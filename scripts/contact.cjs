// Build a labeled contact sheet from a folder of stills.
//   node contact.cjs <stills-dir> <out.jpg> [--cols 6] [--cell 300]
// Stills are named 0000.jpg ... so sorting matches frame order.
const fs = require('fs');
const path = require('path');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
const dir = process.argv[2], out = process.argv[3];
if (!dir || !out) { console.error('usage: node contact.cjs <stills-dir> <out.jpg> [--cols 6] [--cell 300]'); process.exit(1); }
const cols = Number(arg('cols', 6)), cell = Number(arg('cell', 300));

let canvasMod;
const depsDir = arg('deps', null);
try {
  canvasMod = require(require.resolve('@napi-rs/canvas', { paths: [depsDir, process.cwd(), __dirname].filter(Boolean) }));
} catch (e) {
  console.error('Cannot resolve @napi-rs/canvas. Install it or run from a directory that has it.');
  process.exit(2);
}
const { createCanvas, loadImage } = canvasMod;

(async () => {
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png)$/i.test(f)).sort();
  if (!files.length) { console.error('no images in ' + dir); process.exit(1); }
  const rows = Math.ceil(files.length / cols);
  const rowH = Math.round(cell * 0.72) + 22;
  const c = createCanvas(cols * cell, rows * rowH);
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < files.length; i++) {
    const im = await loadImage(path.join(dir, files[i]));
    const s = Math.min((cell - 8) / im.width, (rowH - 30) / im.height);
    const w = im.width * s, h = im.height * s;
    const cx = (i % cols) * cell, cy = Math.floor(i / cols) * rowH;
    x.drawImage(im, cx + (cell - w) / 2, cy + (rowH - 22 - h) / 2, w, h);
    x.fillStyle = '#111'; x.font = '700 15px sans-serif';
    x.fillText(files[i].replace(/\.[^.]+$/, ''), cx + 5, cy + rowH - 4);
  }
  fs.writeFileSync(out, await c.encode('jpeg', 86));
  console.log('contact ->', out, c.width + 'x' + c.height, files.length, 'frames');
})();
