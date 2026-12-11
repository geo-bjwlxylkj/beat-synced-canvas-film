// Minimal runnable template: 180 frames, 30 fps, beat grid 15k+2 (77/92/107/122).
// Authored at 1280x720; render.cjs scales the same canvas to 1920x1080 via setTransform.
// Replace the three scene functions with your own; keep drawFrame deterministic.
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d', { alpha: false });
const W = 1280, H = 720;
const paper = '#F1EADD', ink = '#1E1917', brand = '#9A1B1B';
const sans = '"Microsoft YaHei","Noto Sans SC",sans-serif';
const serif = '"Noto Serif SC","Microsoft YaHei",serif';
const mono = '"DejaVu Sans Mono",monospace';

const range = (n, a, b) => Math.max(0, Math.min(1, (n - a) / (b - a)));
const smooth = x => x * x * (3 - 2 * x);
const ease = x => 1 - Math.pow(1 - x, 3);
const mix = (a, b, p) => a + (b - a) * p;

function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function rounded(x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function circle(x, y, r, c) { if (r <= 0) return; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function lines(coords, c, width = 1) { if (!coords.length) return; g.beginPath(); g.moveTo(...coords[0]); for (let i = 1; i < coords.length; i++) g.lineTo(...coords[i]); g.strokeStyle = c; g.lineWidth = width; g.stroke(); }
function txt(text, x, y, size, color = ink, weight = 400, family = sans, align = 'left') {
  g.fillStyle = color; g.font = (Math.round(weight / 100) * 100) + ' ' + size + 'px ' + family;
  g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(text, x, y);
}
// type() is monospace: ASCII only. Chinese must use txt(..., sans|serif) or it renders as tofu.
function type(text, x, y, size, color, align = 'left') { txt(text, x, y, size, color, 500, mono, align); }
function grad(x, y, x2, y2, stops) { const gr = g.createLinearGradient(x, y, x2, y2); stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr; }
function withAlpha(alpha, fun) { g.save(); g.globalAlpha *= Math.max(0, Math.min(1, alpha)); fun(); g.restore(); }
function frameBox(x, y, w, h, c, weight = 1) { g.strokeStyle = c; g.lineWidth = weight; g.strokeRect(x, y, w, h); }
function keys(f, points) {
  if (f <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) if (f <= points[i][0]) {
    const [f0, v0] = points[i - 1], [f1, v1] = points[i];
    return v0 + (v1 - v0) * smooth(range(f, f0, f1));
  }
  return points[points.length - 1][1];
}
function pop(f, beat, delta, dur = 5) { const p = range(f, beat, beat + dur); return delta * (1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2)); }
function tap(f, start, duration = 6) { const t = range(f, start, start + duration); return Math.sin(Math.PI * t) * (1 - t); }

const grain = document.createElement('canvas'); grain.width = grain.height = 140;
(() => {
  let seed = 19980516; const rnd = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  const gg = grain.getContext('2d'), gd = gg.createImageData(140, 140);
  for (let i = 0; i < gd.data.length; i += 4) { const v = 235 + rnd() * 20; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 26; }
  gg.putImageData(gd, 0, 0);
})();
const texture = g.createPattern(grain, 'repeat');
function sheet() { rect(0, 0, W, H, paper); rect(0, 0, W, H, texture); }

// 1) 0–77 黑场光点 → 纸色圆铺满（2.57 s）
function intro(f) {
  rect(0, 0, W, H, '#06080d');
  const cx = 640, cy = 348;
  if (f < 8) {
    const sp = 1 - range(f, 4, 8);
    const sg = g.createRadialGradient(cx, cy, 0, cx, cy, 70);
    sg.addColorStop(0, 'rgba(176,222,255,' + (.9 * sp) + ')');
    sg.addColorStop(.35, 'rgba(120,186,255,' + (.4 * sp) + ')');
    sg.addColorStop(1, 'rgba(120,180,255,0)');
    circle(cx, cy, 72, sg);
  }
  for (let k = 0; k < 2; k++) {
    const t = (((f - 6) / 30 + k * .5) % 1 + 1) % 1;
    g.strokeStyle = 'rgba(120,180,240,' + ((1 - t) * .22).toFixed(3) + ')';
    g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, 12 + t * 120, 0, Math.PI * 2); g.stroke();
  }
  withAlpha(range(f, 4, 10) * (1 - range(f, 62, 70)), () => {
    type('FRAME ' + String(f).padStart(3, '0') + ' / 180', 40, 650, 12, 'rgba(200,220,244,.62)');
    type('GRID 15k+2  ·  30 FPS  ·  1280×720', 40, 668, 12, 'rgba(200,220,244,.42)');
    const c = 'rgba(190,214,240,.20)';
    [[30, 30, 1, 1], [W - 30, 30, -1, 1], [30, H - 30, 1, -1], [W - 30, H - 30, -1, -1]].forEach(([x, y, sx, sy]) => lines([[x, y + sy * 14], [x, y], [x + sx * 14, y]], c, 1));
  });
  if (f >= 73) {
    const r = keys(f, [[73, 36], [74, 320], [75, 650], [76, 930], [77, 1140]]);
    circle(cx, cy, r, paper);
    const fade = range(f, 68, 73);
    if (fade > 0) withAlpha(fade, () => txt('逐拍成片', cx, cy - 6, 54, '#2a2320', 600, serif, 'center'));
  }
}

// 2) 77–137 字卡：每拍一张；底带压重音；132–137 整页抬起
function cards(f) {
  rect(0, 0, W, H, brand);
  g.save();
  g.translate(0, -H * ease(range(f, 132, 137)));
  sheet();
  txt('逐帧 · 卡点 · 成片', 92, 96, 22, 'rgba(30,25,23,.72)', 600, serif);
  type('BEAT CARDS  /  4 BEATS', 92, 120, 11, 'rgba(30,25,23,.40)');
  lines([[92, 136], [W - 92, 136]], 'rgba(30,25,23,.22)', 1);

  const beats = [77, 92, 107, 122];
  let idx = 0;
  for (let i = 0; i < beats.length; i++) if (f >= beats[i]) idx = i;
  const b = beats[idx], local = f - b, word = COPY.words[idx % COPY.words.length];

  // 红底带压重音：每拍第一帧最强，约 9 帧退净
  const bandA = .13 * (1 - smooth(range(local, 0, 9)));
  if (bandA > 0) rect(0, H * .667, W, H * .333, 'rgba(154,27,27,' + bandA.toFixed(3) + ')');

  // 落拍即满可见：只做缩放落位与上浮，不做透明度淡入，否则鼓点帧是空画面
  const p = ease(range(local, 0, 6));
  const sc = 0.96 + 0.04 * p;
  const rot = [-.012, .008, -.006, .010][idx % 4];
  g.save();
  g.translate(640, 390);
  g.rotate(rot);
  g.scale(sc, sc);
  const dy = (1 - p) * 18;
  g.shadowColor = 'rgba(60,40,30,.20)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
  rounded(-330, -180 + dy, 660, 360, 6, '#FBF6EC');
  g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
  frameBox(-330, -180 + dy, 660, 360, 'rgba(30,25,23,.16)', 1);
  type(String(idx + 1).padStart(2, '0') + ' / 04', -296, -126 + dy, 12, 'rgba(30,25,23,.40)');
  type('BEAT ' + b, 296, -126 + dy, 12, 'rgba(154,27,27,.62)', 'right');
  txt(word, 0, 36 + dy, 150, ink, 700, serif, 'center');
  lines([[-260, 116 + dy], [260, 116 + dy]], 'rgba(154,27,27,.55)', 2);
  txt('落在 15k+2 网格上', 0, 150 + dy, 15, 'rgba(30,25,23,.52)', 400, sans, 'center');
  g.restore();

  if (f < 92) {
    const hp = range(f, 77, 90);
    withAlpha(hp, () => type('CUT ON THE BEAT', W - 92, 120, 11, 'rgba(30,25,23,.40)', 'right'));
  }
  g.restore();
}

// 3) 137–180 落版
function outro(f) {
  rect(0, 0, W, H, brand);
  const w = ease(range(f, 140, 152));
  if (w > 0) {
    withAlpha(w, () => {
      txt(COPY.title, 640, 360, 128, '#FBF6EC', 700, serif, 'center');
      type(COPY.en, 640, 404, 20, 'rgba(251,246,236,.72)', 'center');
    });
  }
  const lp = range(f, 150, 160);
  if (lp > 0) {
    const half = 260 * smooth(lp);
    lines([[640 - half, 446], [640 + half, 446]], 'rgba(251,246,236,.5)', 1.4);
  }
  withAlpha(range(f, 156, 166), () => type('180 FRAMES · 6.00 S · 15k+2', 640, 486, 13, 'rgba(251,246,236,.56)', 'center'));
  const fade = range(f, 172, 180);
  if (fade > 0) rect(0, 0, W, H, 'rgba(0,0,0,' + fade + ')');
}

function drawFrame(frame) {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frame)));
  g.save();
  g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  g.lineJoin = 'round'; g.lineCap = 'round';
  let i = SHOTS.findIndex(k => f < k[1]); if (i < 0) i = SHOTS.length - 1;
  [intro, cards, outro][i](f);
  g.restore();
}
window.drawFrame = drawFrame;
window.FILM_FRAMES = TOTAL_FRAMES;
window.filmReady = Promise.resolve();
window.drawFrame(0);
