// Extract exact frames from a rendered MP4 for visual spot checks.
//   node spot.cjs video.mp4 <out-dir> 0 77 137 1289
// Files are written as frame_<n>.jpg (frame index, not container pts).
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [file, outDir, ...rest] = process.argv.slice(2);
if (!file || !outDir || !rest.length) {
  console.error('usage: node spot.cjs video.mp4 <out-dir> <frame> [frame ...]');
  process.exit(1);
}
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const frames = rest.map(Number).filter(n => Number.isFinite(n));
fs.mkdirSync(outDir, { recursive: true });

const select = frames.map(n => `eq(n\\,${n})`).join('+');
const tmp = fs.mkdtempSync(path.join(outDir, '.spot-'));
const r = spawnSync(FFMPEG, ['-y', '-v', 'error', '-i', path.resolve(file),
  '-vf', `select='${select}',scale=960:-2`, '-vsync', '0', '-frame_pts', '1',
  path.join(tmp, 'p%04d.jpg')], { maxBuffer: 1 << 28 });
if (r.status !== 0) { console.error((r.stderr || '').toString() || 'ffmpeg failed'); process.exit(1); }

// -frame_pts names files by decoded pts; map sorted outputs back to requested frames in order.
const outs = fs.readdirSync(tmp).filter(f => f.endsWith('.jpg')).sort();
if (outs.length !== frames.length) {
  console.error('expected', frames.length, 'frames, ffmpeg produced', outs.length);
}
outs.forEach((name, i) => {
  const n = frames[Math.min(i, frames.length - 1)];
  fs.copyFileSync(path.join(tmp, name), path.join(outDir, `frame_${String(n).padStart(4, '0')}.jpg`));
});
fs.rmSync(tmp, { recursive: true, force: true });
console.log('spot ->', path.resolve(outDir), frames.join(','));
