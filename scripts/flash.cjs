// Scan a rendered MP4 for isolated one-frame flashes, hard cuts and dark frames.
//   node flash.cjs video.mp4 [--fps 30] [--cuts 77,92,137] [--raw scan.raw]
//
// A flash is a frame that differs a lot from BOTH neighbours while the neighbours
// resemble each other: p>26 && q>26 && cross<0.42*min(p,q) on 64x36 grayscale
// (mean absolute difference, 0-255). This catches accidental single-frame pops
// that contact sheets and eyeballing usually miss.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
const file = process.argv[2];
if (!file) { console.error('usage: node flash.cjs video.mp4 [--fps 30] [--cuts 77,92] [--raw scan.raw]'); process.exit(1); }
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const fps = Number(arg('fps', 30));
const raw = path.resolve(arg('raw', path.join(os.tmpdir(), 'flash-scan.raw')));
const w = 64, h = 36;

const r = spawnSync(FFMPEG, ['-y', '-v', 'error', '-i', path.resolve(file),
  '-vf', `scale=${w}:${h},format=gray`, '-f', 'rawvideo', raw], { maxBuffer: 1 << 28 });
if (r.status !== 0) { console.error((r.stderr || '').toString() || 'ffmpeg failed'); process.exit(1); }

const buf = fs.readFileSync(raw);
const n = Math.floor(buf.length / (w * h));
const frames = [];
for (let i = 0; i < n; i++) {
  const s = buf.subarray(i * w * h, (i + 1) * w * h);
  let sum = 0; for (let j = 0; j < s.length; j++) sum += s[j];
  frames.push({ gray: sum / s.length, data: Buffer.from(s) });
}
const d = (a, b) => { let t = 0; for (let j = 0; j < a.data.length; j++) t += Math.abs(a.data[j] - b.data[j]); return t / a.data.length; };

console.log('frames', n, '(' + (n / fps).toFixed(2) + 's @' + fps + ')');
const rows = [];
for (let i = 1; i < n - 1; i++) {
  const p = d(frames[i - 1], frames[i]), q = d(frames[i], frames[i + 1]), c = d(frames[i - 1], frames[i + 1]);
  rows.push({ i, p, q, c, g: frames[i].gray });
}
const flash = rows.filter(r => r.p > 26 && r.q > 26 && r.c < Math.min(r.p, r.q) * 0.42);
console.log('single-frame flashes:', flash.length ? flash.map(r => `#${r.i} p${r.p.toFixed(0)} q${r.q.toFixed(0)} x${r.c.toFixed(0)}`).join(' | ') : 'none');

const cuts = arg('cuts', null);
if (cuts) {
  const ks = String(cuts).split(',').map(Number);
  console.log('diff at cuts:', ks.map(k => `${k}:${rows[k - 1] ? rows[k - 1].p.toFixed(0) : '-'}`).join(' '));
}
const biggest = rows.slice().sort((a, b) => b.p - a.p).slice(0, 12).map(r => `#${r.i}(${r.p.toFixed(0)})`);
console.log('largest adjacent diffs:', biggest.join(' '));
const dark = frames.map((f, i) => [i, f.gray]).filter(([, g]) => g < 125);
console.log('dark frames (<125):', dark.length, dark.length ? 'first at #' + dark[0][0] : '');
