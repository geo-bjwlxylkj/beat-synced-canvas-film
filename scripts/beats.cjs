// Detect beat frames from a raw 16-bit mono PCM track and check them against a frame grid.
// 1) Extract PCM (before encoding, so there is no AAC priming offset):
//    ffmpeg -i track.m4a -ac 1 -ar 48000 -f s16le track.raw
// 2) node beats.cjs track.raw [--sr 48000] [--fps 30] [--grid 15] [--json beats.json]
//
// Output: per-frame RMS onset peaks, the first-beat offset modulo the grid, and any
// beats that stray more than ±1 frame off the grid. Use the modal offset N to build
// the picture grid "grid*k + N" and place every cut/peak on it.
const fs = require('fs');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
const file = process.argv[2];
if (!file) { console.error('usage: node beats.cjs track.raw [--sr 48000] [--fps 30] [--grid 15]'); process.exit(1); }
const SR = Number(arg('sr', 48000)), FPS = Number(arg('fps', 30)), GRID = Number(arg('grid', 15));
const buf = fs.readFileSync(file);
const total = Math.floor(buf.length / 2);
const SPF = SR / FPS;
const nFrames = Math.floor(total / SPF);
if (nFrames < 10) { console.error('PCM too short: ' + nFrames + ' frames'); process.exit(1); }
console.log('samples', total, '≈', nFrames, 'frames');

const rms = new Array(nFrames).fill(0);
for (let f = 0; f < nFrames; f++) {
  const s0 = Math.floor(f * SPF), s1 = Math.min(total, Math.floor((f + 1) * SPF));
  let sum = 0;
  for (let i = s0; i < s1; i++) { const v = buf.readInt16LE(i * 2) / 32768; sum += v * v; }
  rms[f] = Math.sqrt(sum / Math.max(1, s1 - s0));
}
const max = Math.max(...rms);
const norm = rms.map(v => v / max);

const hits = [];
for (let f = 3; f < nFrames; f++) {
  const prev = (norm[f - 1] + norm[f - 2] + norm[f - 3]) / 3;
  if (norm[f] > 0.28 && norm[f] - prev > 0.13 &&
      norm[f] >= norm[f - 1] && norm[f] >= Math.min(norm[f + 1] || 0, norm[f + 2] || 0)) {
    hits.push({ f, v: +norm[f].toFixed(3) });
  }
}
const merged = [];
for (const h of hits) {
  const last = merged[merged.length - 1];
  if (last && h.f - last.f < 8) { if (h.v > last.v) merged[merged.length - 1] = h; }
  else merged.push(h);
}
console.log('beats', merged.length);
console.log(merged.map(h => h.f + '(' + h.v + ')').join('  '));
if (!merged.length) process.exit(0);

// Mode of (beat mod grid) is more reliable than the first hit alone.
const votes = new Array(GRID).fill(0);
for (const h of merged) votes[h.f % GRID]++;
const base = votes.indexOf(Math.max(...votes));
console.log('\ngrid base =', base, '=> picture grid is', GRID + 'k+' + base);
const off = merged.map(h => ((h.f - base) % GRID + GRID) % GRID).filter(v => v !== 0 && v !== 1 && v !== GRID - 1);
console.log('beats off-grid by >1 frame:', off.length ? off.join(',') : 'none');

const json = arg('json', null);
if (json) { fs.writeFileSync(json, JSON.stringify({ sr: SR, fps: FPS, grid: GRID, base, beats: merged }, null, 1)); console.log('wrote', json); }
