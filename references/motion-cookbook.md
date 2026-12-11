# Motion cookbook

Reusable beat-synced devices. Frame numbers assume 30 fps, 120 BPM, grid `15k+N`.
All snippets are 720p units and deterministic.

## Easing kit

```js
const range=(n,a,b)=>Math.max(0,Math.min(1,(n-a)/(b-a)));
const smooth=x=>x*x*(3-2*x), ease=x=>1-Math.pow(1-x,3);
function keys(f,pts){ /* piecewise smooth interpolation through [frame,value] */ }
const back=x=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}; // overshoot
const pop=(f,beat,dur=5)=>1+0.06*back(range(f,beat,beat+dur)); // 1→1.06→1
const tap=(f,start,dur=6)=>Math.sin(Math.PI*range(f,start,start+dur))*(1-range(f,start,start+dur));
```

- `pop` for arrivals on a beat (logo, card, badge).
- `tap` for decaying accent pulses (beats 242, 246 in the case study).
- `keys` for multi-point camera/scale moves; always feed sorted `[frame,value]`.

## 1. Paper bloom transition

Connect a dark scene to a paper scene without a cut: a paper-colored circle expands from
the subject point and fills the frame on the beat.

```js
if(f>=73){
  const r=keys(f,[[73,36],[74,320],[75,650],[76,930],[77,1140]]);
  circle(cx,cy,r,paper);
}
```

Pair with a near-black vignette falling away; on the beat frame the next scene's card is
already fully visible.

## 2. Beat cards / sixteen-flash identity

Four cards per beat on the case study: 3.75 frames each, so cards 1/5/9/13 coincide with
beats 77/92/107/122. Each card is a full layout swap (not a list), and the beat card gets
a red band across the lower third as the accent.

```js
const cards=[c0,c1,...c15];
const slot=Math.floor((f-77)/3.75);
withAlpha(1,()=>cards[slot](f));                 // fully visible on arrival
const accent=(slot%4===0)? 0.15*(1-smooth(range(f-77-(slot*3.75),0,8))) : 0;
if(accent>0) rect(0,H*.667,W,H*.333,`rgba(154,27,27,${accent})`);
```

Rules: swap, don't fade; keep every variant on the same paper base; pulse only the band,
never the whole frame (full-frame white flashes fatigue the eye).

## 3. Page push, lift and PPT-style drop

- **Push up:** new page `y = H*(1-ease(range(f,a,b)))`, old page dims
  `rect(0,0,W,H,rgba(0,0,0,.18*p))`.
- **Lift away:** translate the whole page up over 5 frames and draw a shadow trailing
  below it — this hides the seam to the next scene.
- **Drop page (case study 482–497):** the incoming page starts at `y=-H*0.7`, falls with
  `ease`, its bottom edge casts a 24–32 px shadow, the page underneath dims by 12–18%;
  at the cut, the dropped page is already at final coordinates, so the next scene starts
  pixel-identical.

```js
const p=ease(range(f,482,497)), y=-H*.7*(1-p);
g.save(); g.shadowColor='rgba(0,0,0,.35)'; g.shadowBlur=30; g.shadowOffsetY=18;
page(y); g.restore();
```

## 4. Tile mosaic → pull back

Render each tile once into a cached canvas (`cacheTiles()`), then shrink the grid in
stepped segments (e.g. 556–563, 572–578, 587–593, 602–608), each step a `smooth` scale
between two layouts. At the last step crossfade to a dot lattice to hand off.

## 5. Stroke-draw badge (seal)

Starts sit on half-beats: `start + 7.5*k`. Each element draws via path progress, with an
arc sweep for rings:

```js
const sweep=(cx,cy,r,prog,w)=>{
  if(prog<=0)return;
  g.beginPath();
  prog>=1 ? g.arc(cx,cy,r,0,Math.PI*2)
          : g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*prog);
  g.strokeStyle=ink; g.lineWidth=w; g.stroke();
};
```

For text along an arc, place glyphs by angle and rotate each one; reveal character count
`reveal*fullLength` so letters appear one per beat subdivision. Trace official line art by
its centerline, never rescale a bitmap.

## 6. Particle dust dissolve

Precompute particles at load:

```js
const dust=Array.from({length:170},()=>({
  x:(rnd()-.5)*620, y:(rnd()-.5)*150,
  vx:(rnd()-.5)*260, vy:-20-110*rnd(), w:.8+1.8*rnd(), a:.35+.5*rnd()
}));
```

At draw time `dt=f-start`, `x += vx*dt/30`, opacity ramps out over the last third. Raise a
warm haze by ≤30% instead of whitening the frame; cut to the next scene while dust is
still visible so the transition reads as one action.

## 7. Galaxy scatter

Dust points precomputed on a spiral (radius, angle, jitter). Per frame:
`angle + speed*(f-start)` with speed ramping up late; radial drift outward near the end.
Schools light up on quarter-beats: one index per 3.75 frames. Labels ride an ellipse
*trend*: place them at radius 0.90–1.06 with ±1.4° tangential jitter; draw leader lines
first, label plates after. Never draw the reference ellipse itself.

## 8. Dot lattice

`7×13` grid, period exactly 15 frames, phase `(j*3+i*2)%7` so neighbouring dots hit
different phases. A red dot pulls a thread, one dot zooms in, the red field swallows the
frame for two frames (peak held twice, not once), then a line drawing blooms out.

## 9. Disc assembly and spin

- Layer order: hub → bolts → outer casing → blades (34 blades, 1.8 frames apart, 4-frame
  growth each, root grows outward).
- Spin: `angle = base + k*smooth(accel)`; add short motion-blur arcs (2–3 ghost strokes
  at `angle-δ`) only while accelerating.
- Camera: slow push 1→1.10 across the whole shot, one quick punch (1.04→1.12 in 10
  frames) before the cut.

## 10. Terminal and cursor pages

Typing: `chars = floor(range(f,t0,t1)*text.length)`; caret blinks every 8 frames.
Multi-cursor construction: each layer owns a cursor color and a drag rectangle; the layer
appears when its cursor reaches the drop point, with handles flashing for 3 frames.

## 11. Sound-design pairing

- Hard cut / layout swap → on the beat.
- Accent band or 6% scale pop → beat + 0–2 frames.
- Sub-cuts inside a shot → half-beat (7.5).
- Camera settle → 12–15 frames after the last move, i.e. exactly one beat of stillness
  before the next cut, so the viewer can read the frame.

## 12. QA for motion

- Empty beat frame = alpha entrance started on the beat. Use scale entry.
- "Card look" on a map opener = geometry ends mid-frame. Extend arterials/rivers beyond
  the viewport so no line terminates visibly.
- Frozen frame = two identical adjacent frames. `flash.cjs` won't flag it; the adjacent
  diff list drops to ~0 for a stretch — inspect if a section looks static.
- Review top-12 adjacent diffs against the storyboard after every render.
