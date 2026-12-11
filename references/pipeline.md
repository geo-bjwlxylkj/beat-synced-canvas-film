# Pipeline reference

## 1. Rendering model

- Authoring canvas: **1280×720**. Delivery canvas: **1920×1080** (scale 1.5).
- `drawFrame(f)` clamps `f` to `[0, TOTAL_FRAMES-1]`, then
  `g.setTransform(canvas.width/1280, 0, 0, canvas.height/720, 0, 0)`.
- Every scene is `scenes[i](f)`; the shot table decides `i` by `f < SHOTS[i][1]`.
- JPEG q95 → `ffmpeg -f image2pipe -vcodec mjpeg -framerate 30` is lossless enough for
  graphics; keep q95 and CRF 15. Lower q shows ringing on thin serif strokes.
- Renderer and preview share the files `content.js` + `film.js`; the preview only adds a
  scrubber and an audio clock. Keep it that way or QA stops predicting the export.

### Determinism

- Module-level: seed an LCG (`seed=(1664525*seed+1013904223)>>>0`), build star fields,
  dust arrays, grain textures once.
- Draw-time: only interpolate precomputed values. `Math.sin` is fine; `Math.random`,
  `Date.now`, and mutating shared state are not.
- Structured scatter (building blocks, particles) may use modular arithmetic of the
  index (`(i*7+j*13+d*3)%5`) so it never touches the shared RNG.

### Text and fonts

- `txt(text,x,y,size,color,weight,family,align)` — CJK-capable families:
  `"Microsoft YaHei","Noto Serif SC"` etc. Weight is rounded to hundreds.
- `type()` is DejaVu Sans Mono: **ASCII only**. Chinese in `type()` renders as tofu.
- `font` strings must put the CJK family first; the fallback chain in @napi-rs/canvas
  silently drops glyphs otherwise.

## 2. Beat grid

At `fps` frames per second and `BPM` beats per minute:

```
framesPerBeat = fps * 60 / BPM          // 30 fps @120 BPM = 15
halfBeat      = framesPerBeat / 2       // 7.5
```

Phase `N` comes from `beats.cjs` (mode of `beatFrame % framesPerBeat`). All boundaries:
`start = k*framesPerBeat + N`; half-beat starts `+ 7.5` are allowed for sub-cuts
(e.g. the 十六闪 uses four cards per beat at 3.75-frame spacing, so cards 1/5/9/13 land
exactly on beats).

### Where the audio delay comes from

1. Decode the source track to mono 16-bit PCM *before* any AAC encode and detect beats
   there. This is the reference timeline.
2. The exported AAC adds encoder priming (typically 1024 samples ≈ 21–23 ms ≈ 0.7 frame
   at 30 fps). The listener hears the beat slightly late relative to container time.
3. Two compatible fixes:
   - Keep the picture grid from step 1 (recommended) — the grid already represents what
     the audience hears after priming; or
   - measure PCM ↔ decoded cross-correlation for the whole track (a constant lag if the
     encode is uniform) and compensate at mux time with `adelay=<ms>|<ms>`.
4. The case study measured a fixed 21 ms lag (341 samples @16k) and used
   `adelay=21|21`, keeping every frame number unchanged.

## 3. Encoding command

```
ffmpeg -y -f image2pipe -vcodec mjpeg -framerate 30 -i pipe:0 \
       -i assets/music.m4a -map 0:v -map 1:a \
       -c:v libx264 -threads 4 -preset medium -crf 15 -pix_fmt yuv420p \
       -vf unsharp=5:5:0.35:5:5:0 -vsync cfr -r 30 -t 43.0000 \
       -af "adelay=21|21,atrim=end=42.98,afade=t=out:st=41.75:d=1.23" \
       -c:a aac -b:a 192k -movflags +faststart out.mp4
```

- `-t` must equal `TOTAL_FRAMES/fps` exactly (43.0000 for 1290@30).
- `unsharp` restores crispness lost by JPEG 4:2:0 chroma; keep it subtle.
- Fade the music out slightly before the picture ends (1.2 s), so the film closes on
  silence rather than a truncated AAC frame.

## 4. Orthographic map zoom (case study opener)

Screen mapping for a globe centered at `(cx,cy)`, reference lon/lat `(lon0,lat0)`:

```
g3(lon,lat): x = cos(lat)*sin(lon-lon0)
             y = cos(lat0)*sin(lat) - sin(lat0)*cos(lat)*cos(lon-lon0)
             z = sin(lat0)*sin(lat) + cos(lat0)*cos(lat)*cos(lon-lon0)
px = [cx + R*x, cy - R*y]      // apply only where z >= 0 (visible hemisphere)
```

`R` is the globe radius in pixels. For a one-shot dive that keeps perceived speed
constant, interpolate **log(R)** between keyframes:

```
R(f) = exp( lerp(log R0, log R1, smoothstep((f-f0)/(f1-f0))) )
```

Case study keys `(frame, radius)`:
`430 → 700 → 1500 → 4000 → 12000 → 40000 → 120000 → 400000 → 1e6 → 1.6e6 → 1.9e6 → 2e6`
at frames `0,8,16,24,32,40,46,52,58,64,70,76`. Front ≈ 6–12%/frame, sprint ≈ 18–20%/f
(f40–52), braking to 8%/f, then 3%→0.85%/f for a readable settle.

Layer opacity is a function of `R`, not of frame numbers:

```js
const fadeIn  = (a,b) => smooth(range(R,a,b));
const fadeOut = (a,b) => 1 - smooth(range(R,a,b));
```

so continents, borders, labels and the street map appear at the right zoom even if the
timing is retuned. Pixels-per-degree at the center: `ppd = R*π/180*cos(lat0)`; use it to
size labels and geometry that should not scale with R.

Detect "deep zoom" performance issues early: project polygons once per frame is O(points);
for planet-scale datasets clip to the visible hemisphere before stroking, and never draw
a polygon whose screen radius exceeds a few screen diagonals.

## 5. Preview

`index.html` loads `content.js`, `film.js`, canvas 1920×1080, a play button, a scrubber and
an `<audio>` element (if a track exists). `audio.currentTime*30` chooses the frame; the
render pipeline uses the same `drawFrame`. When there is no audio, drive the preview from
`performance.now()`.

## 6. QA thresholds

`flash.cjs` uses 64×36 grayscale, mean absolute difference (0–255):

- single-frame flash: `p > 26 && q > 26 && cross < 0.42*min(p,q)`
- run it on the **encoded MP4**, not on PNG stills — encoding can introduce or hide pops
- legitimate large diffs: bloom transitions, page lifts, hard cuts on beats. Verify each
  top-12 diff against the storyboard.
- dark-frame census (`gray < 125`) should match your designed dark sections; a single
  isolated dark frame is a bug.

`spot.cjs` decodes exact frames via `select='eq(n\,X)+...' -vsync 0 -frame_pts 1`; use it
after every re-render to confirm no decoder-level corruption at cuts.

## 7. Delivery checklist

- [ ] `ffmpeg -i` shows exact duration, `TOTAL_FRAMES` frames, 1920×1080, AAC stereo.
- [ ] `flash.cjs`: no single-frame flashes; all cuts on grid.
- [ ] Spot frames at open / first cut / middle / logo / last frame.
- [ ] Storyboard table, `content.js`, and the render agree on every boundary.
- [ ] Audio ends in silence (fade), video ends on the designed last frame.
