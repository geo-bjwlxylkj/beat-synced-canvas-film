// Deterministic per-frame Canvas export -> FFmpeg. Generic version of film/render.cjs.
// Usage (run from a directory whose node_modules can resolve @napi-rs/canvas):
//   node render.cjs --film <project-dir> [--out out.mp4]
//   node render.cjs --film <project-dir> --frames 0-179        // partial range
//   node render.cjs --film <project-dir> --frames 10,77,137    // selected frames
//   node render.cjs --film <project-dir> --stills <dir> [--frames ...]
//   node render.cjs --film <project-dir> --audio track.m4a [--audio-offset-ms 21]
//        [--fade-out 41.75,1.23] [--fps 30] [--crf 15] [--scale 1.5] [--encode-scale 1]
//
// The film project must expose window.drawFrame(f), an optional window.FILM_FRAMES,
// and (in browser) #play/#scrub only for preview; the renderer needs drawFrame only.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');
const { once } = require('events');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
}

const filmDir = path.resolve(arg('film', '.'));
const fps = Number(arg('fps', 30));
const crf = String(arg('crf', 15));
const scale = Number(arg('scale', 1.5)); // canvas is authored at 1280x720, export 1920x1080
const audioFile = arg('audio', null);
const audioOffset = Number(arg('audio-offset-ms', 0));
const fadeOut = arg('fade-out', null) ? String(arg('fade-out')).split(',').map(Number) : null;
const stillsDir = arg('stills', null);
const outFile = path.resolve(arg('out', path.join(filmDir, '..', 'output', 'film.mp4')));

const depsDir = arg('deps', null);

function canvasModule() {
  const tries = [depsDir, filmDir, process.cwd(), __dirname].filter(Boolean);
  try {
    return require(require.resolve('@napi-rs/canvas', { paths: tries }));
  } catch (e) {
    console.error('Cannot resolve @napi-rs/canvas from ' + tries.join(', '));
    console.error('Run `npm i @napi-rs/canvas` in the film project, or run this script from a directory that has it.');
    process.exit(2);
  }
}
const { createCanvas, Image } = canvasModule();
const film = createCanvas(Math.round(1280 * scale), Math.round(720 * scale));

const surface = {
  document: {
    querySelector: s => s === 'canvas' ? film : {},
    createElement: () => createCanvas(140, 140)
  },
  window: {},
  console,
  Image: class extends Image {
    set src(file) { super.src = fs.readFileSync(path.isAbsolute(file) ? file : path.join(filmDir, file)); }
    get src() { return super.src; }
  }
};
vm.createContext(surface);
// Convention: geo.js (optional data), content.js (shot table / copy), film.js (drawing).
const sources = ['geo.js', 'content.js', 'film.js']
  .filter(f => fs.existsSync(path.join(filmDir, f)));
if (!sources.includes('film.js')) {
  console.error('Missing film.js in ' + filmDir);
  process.exit(2);
}
for (const file of sources) {
  vm.runInContext(fs.readFileSync(path.join(filmDir, file), 'utf8'), surface, { filename: file });
}

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';

function parseFrames(spec) {
  if (!spec || spec === true) return null;
  const m = /^(\d+)-(\d+)$/.exec(String(spec));
  if (m) {
    const a = Number(m[1]), b = Number(m[2]);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }
  return String(spec).split(',').map(Number).filter(n => Number.isFinite(n));
}

async function main() {
  if (surface.window.filmReady) await surface.window.filmReady;
  if (typeof surface.window.drawFrame !== 'function') throw Error('window.drawFrame(f) is not defined by film.js');

  const frames = parseFrames(arg('frames', null));
  const total = frames ? Math.max(...frames) + 1 : Number(surface.window.FILM_FRAMES || 0);
  if (!frames && !total) throw Error('Set window.FILM_FRAMES in film.js or pass --frames');

  let outPath = outFile;
  if (stillsDir) {
    outPath = path.resolve(stillsDir);
    fs.mkdirSync(outPath, { recursive: true });
  } else {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
  }

  const list = frames || Array.from({ length: total }, (_, i) => i);
  const duration = (Math.max(...list) + 1) / fps;

  let mux = null;
  if (!stillsDir) {
    const input = ['-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0'];
    if (audioFile) input.push('-i', path.resolve(audioFile));
    input.push('-map', '0:v');
    if (audioFile) {
      input.push('-map', '1:a');
      const af = [];
      if (audioOffset) af.push(`adelay=${audioOffset}|${audioOffset}`);
      af.push(`atrim=end=${duration.toFixed(4)}`);
      if (fadeOut) af.push(`afade=t=out:st=${fadeOut[0]}:d=${fadeOut[1]}`);
      input.push('-af', af.join(','), '-c:a', 'aac', '-b:a', '192k');
    }
    input.push('-c:v', 'libx264', '-threads', '4', '-preset', 'medium', '-crf', crf,
      '-pix_fmt', 'yuv420p', '-vf', 'unsharp=5:5:0.35:5:5:0',
      '-vsync', 'cfr', '-r', String(fps), '-t', duration.toFixed(4),
      '-movflags', '+faststart', outPath);
    mux = spawn(FFMPEG, input, { stdio: ['pipe', 'inherit', 'inherit'] });
  }

  const exit = mux ? once(mux, 'close') : null;
  for (const f of list) {
    surface.window.drawFrame(f);
    const buf = await film.encode('jpeg', 95);
    if (stillsDir) fs.writeFileSync(path.join(outPath, String(f).padStart(4, '0') + '.jpg'), buf);
    else if (!mux.stdin.write(buf)) await once(mux.stdin, 'drain');
  }
  if (mux) {
    mux.stdin.end();
    const [code] = await exit;
    if (code !== 0) throw Error('FFmpeg exited ' + code + ' (set FFMPEG_PATH if ffmpeg is not on PATH)');
    console.log('done ->', outPath, list.length, 'frames', duration.toFixed(2) + 's');
  } else {
    console.log('stills ->', outPath, list.length, 'frames');
  }
}
main().catch(e => { console.error(e.message || e); process.exitCode = 1; });
