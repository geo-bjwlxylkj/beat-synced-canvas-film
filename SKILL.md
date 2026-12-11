---
name: beat-synced-canvas-film
description: Build or replicate a code-rendered, beat-synced promotional film (宣传片 / 卡点视频) — deterministic Canvas per-frame drawing at 1280×720, offline 1080p export through an FFmpeg JPEG pipe, music beat-grid derivation, storyboard-to-frame mapping, and frame-level QA (flash scan, contact sheets, spot frames). Use when the user asks to 用代码做宣传片、逐帧渲染、卡点对齐、复刻宝鸡文理学院式样片、把分镜做成 MP4、or customize an existing canvas film project.
---

# Beat-Synced Canvas Film

## Overview

A complete workflow for films that are **drawn by code, frame by frame**, and cut on a
musical beat grid. No editing software: every frame is a pure function of its frame
number, rendered by @napi-rs/canvas, piped as JPEG into FFmpeg. The same code powers the
browser preview and the offline export, so what you scrub is what you deliver.

This skill ships with a runnable 6-second template, generic export/QA scripts, and the
full 宝鸡文理学院 43 s / 1290-frame project as a case study.

## Quick start (template → first MP4)

```sh
# 1. copy the template out of the skill
cp -r <skill>/assets/template ./my-film && cd my-film
npm install                                   # @napi-rs/canvas

# 2. render (FFmpeg must be on PATH, or set FFMPEG_PATH)
node <skill>/scripts/render.cjs --film . --out ../output/demo.mp4
#   → 180 frames, 6.00 s, 1920×1080

# 3. QA loop
node <skill>/scripts/render.cjs --film . --stills ../output/stills --frames 0,77,92,132,179
node <skill>/scripts/contact.cjs ../output/stills ../output/contact.jpg
node <skill>/scripts/flash.cjs ../output/demo.mp4 --cuts 77,92,107,122,137
node <skill>/scripts/spot.cjs ../output/demo.mp4 ../output/spot 0 77 137 179
```

Preview in a browser: `python -m http.server 8000` in the film folder, open
`http://localhost:8000/`, drag the scrubber. The preview and the export call the same
`drawFrame(f)`.

If `@napi-rs/canvas` lives in another project, pass `--deps <dir>` to `render.cjs` /
`contact.cjs` instead of installing twice.

## Project shape

```
my-film/
├── content.js   shot table [start,end,title,note] + copy; all ends exclusive
├── film.js      helpers + one scene function per shot + drawFrame dispatcher
├── index.html   preview (canvas 1920×1080, play/scrub)
├── package.json @napi-rs/canvas
└── assets/      photos, seal, wordmark, music (user-supplied)
```

`geo.js` is optional data (case study only) that sets `window.GEO` before `film.js` runs.

## Core rules

1. **Determinism.** `drawFrame(f)` may use only `f` and module-level precomputed state.
   No `Date.now()`, no per-frame `Math.random()`. Seeded PRNG is fine **at load time**;
   inside layers that need scatter, use a local modular arithmetic sequence so you never
   advance the shared RNG (otherwise every later frame changes and QA diffs explode).
2. **Author small, render big.** Draw at 1280×720; the canvas element is 1920×1080 and
   `drawFrame` starts with `g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)`.
   All coordinates, font sizes and stroke widths are in 720p units.
3. **Everything lands on the grid.** With 30 fps and 120 BPM, one beat is 15 frames.
   Find the musical phase `N` (see below) and place every cut, card swap and motion peak
   on `15k+N` (or `15k+N±7.5` for half-beats). Never eyeball frame numbers.
4. **The beat frame must be fully visible.** A card that fades in *after* the beat shows
   an empty frame exactly when the drum hits. Use scale/position pops, not alpha ramps,
   to enter on the beat.
5. **One source of truth per shot.** Scene boundaries live in `content.js` (`SHOTS`), not
   inside scene functions. Scene functions receive the absolute frame unless you
   deliberately shift later shots (see "Inserting shots").

## Production workflow

### 1. Fix the beat grid

```sh
ffmpeg -i track.m4a -ac 1 -ar 48000 -f s16le track.raw   # decode BEFORE encoding
node <skill>/scripts/beats.cjs track.raw --grid 15 --json beats.json
```

The script reports the modal offset, e.g. `picture grid is 15k+2`. Use that `N`
everywhere. If the music is not 120 BPM, compute `grid = fps*60/BPM` (e.g. 100 BPM at
30 fps → 18 frames) and keep it integral by adjusting fps or choosing a BPM-friendly cut.

Why not read beats from the final MP4: AAC encoder priming delays audio by ~0.7 frame
(≈21 ms at 16 kHz analysis). If you must align to a decoded track, compensate with
`adelay=<ms>|<ms>` at mux time — never shift the picture grid.

### 2. Write the storyboard table

Create a Markdown table: time, frame range, shot name, and the exact actions with frame
numbers (`77–92 四张字卡`, `422–437 加速模糊`). Every right boundary is the next shot's
first frame and must be `15k+N`. In the case study this table is
`storyboard-beat-grid.md`; it is also the QA checklist later.

### 3. Encode the plan in content.js

```js
const TOTAL_FRAMES = 1290;
const SHOTS = [[0,77,"定位寻踪","..."],[77,137,"校名十六闪","..."], ...];
const COPY = { words:["逐帧","卡点"], ... };
```

### 4. Implement scenes in film.js

One function per shot; the dispatcher only picks the scene and calls it:

```js
function drawFrame(frame){
  const f=Math.max(0,Math.min(TOTAL_FRAMES-1,Math.floor(frame)));
  g.save(); g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  let i=SHOTS.findIndex(k=>f<k[1]); if(i<0)i=SHOTS.length-1;
  scenes[i](f);
  g.restore();
}
```

Keep a small helper kit (`rect/rounded/circle/lines/txt/type/cover/grad/withAlpha/
keys/pop/tap/range/smooth/ease/mix`) — see the template and the motion cookbook.

### 5. Preview and stills QA

Run the preview server, scrub every beat boundary. Then export key frames as stills and
build a contact sheet; check for: empty beat frames, text overflow, tofu glyphs, cut
seams, accidental black frames.

### 6. Full render

```sh
node <skill>/scripts/render.cjs --film . --out out.mp4 \
  --audio assets/music.m4a --audio-offset-ms 21 --fade-out 41.75,1.23
```

Encoding chain: JPEG q95 → `-f image2pipe` → libx264 `crf 15`, `preset medium`,
`yuv420p`, `unsharp=5:5:0.35`, CFR → AAC 192k. Verify with `ffmpeg -i out.mp4`:
duration, frame count, resolution, audio stream.

### 7. Frame-level QA (mandatory before delivery)

| Check | Command | Pass criterion |
|---|---|---|
| One-frame flashes | `flash.cjs out.mp4` | `single-frame flashes: none` |
| Cut strength | `flash.cjs out.mp4 --cuts 77,92,...` | each cut above ~8–10, no surprise 40+ |
| Decoded frames | `spot.cjs out.mp4 dir 0 77 137 1289` | expected content, no corruption |
| Metadata | `ffmpeg -i out.mp4` | exact duration / frames / 1080p / audio |

`flash.cjs` compares 64×36 grayscale frames: a flash is a frame differing >26 from both
neighbours while the neighbours differ <42% of that from each other. Bloom transitions
and page lifts legitimately produce large adjacent diffs — confirm they are the ones you
designed.

## Inserting or extending shots

If you lengthen a middle shot by `d` frames, every later shot's frames shift by `d`.
Two clean options:

- Rewrite later scenes with absolute frames (preferred for new work).
- Keep old scene code untouched and pass `vf = f - shift` for the shifted range (the case
  study does this for scenes 7–15), then rewrite only the changed scenes absolutely.

Never mix both for the same scene, and update `SHOTS` plus the storyboard table in the
same edit.

## Pitfalls (learned the hard way)

- **CJK tofu.** `type()` uses a monospace family without Chinese glyphs. Chinese text must
  go through `txt(..., weight, sans|serif)`. Street names in an early build rendered as
  empty boxes for this reason.
- **Dependency resolution.** `render.cjs` resolves `@napi-rs/canvas` from `--deps`,
  `--film`, cwd, then its own dir. Running from an unrelated folder without `--deps`
  fails with a clear message — install once in the film project and run from there.
- **FFmpeg location.** Don't assume PATH on Windows. `FFMPEG_PATH` overrides; the
  `@ffmpeg-installer/win32-x64` package is a portable fallback. That package has **no
  ffprobe** — use `ffmpeg -i` for metadata.
- **Audio priming.** Grid comes from pre-encode PCM; if you later hear the picture late,
  measure PCM↔decoded cross-correlation once and bake `adelay` into the mux. Do not
  re-time the storyboard.
- **Beat-frame emptiness.** Alpha-based card entrances make the beat frame blank. Enter
  at full opacity.
- **Array destructuring of road tuples.** `[[lon,lat],[lon,lat],width]` needs
  `for (const [[a,b],[c,d],w] of roads)`. Destructuring five scalars silently yields
  `NaN` coordinates and invisible geometry.
- **Shared RNG.** A `random()` call inside a draw function rewrites history for every
  subsequent frame. Precompute, or use arithmetic scatter.
- **index.html vs render.cjs.** Both must load the same `content.js → film.js`; don't
  fork logic into the player.
- **Memory.** 1290 frames stream one JPEG at a time; never accumulate frames in an array.

## Resources

- `assets/template/` — runnable 180-frame demo (intro bloom, four beat cards, closing).
- `scripts/render.cjs` — generic stills/range/full renderer with optional audio mux.
- `scripts/beats.cjs` — PCM → beat frames + grid phase.
- `scripts/flash.cjs` — one-frame flash / cut / dark-frame scan.
- `scripts/contact.cjs` — labeled contact sheets from stills.
- `scripts/spot.cjs` — extract exact decoded frames for visual checks.
- `references/pipeline.md` — coordinate system, zoom math, encoding, audio alignment.
- `references/motion-cookbook.md` — beat-synced motion devices with frame formulas.
- `references/case-bwu/` — the full 43 s project: `film.js`, `geo.js`, `content.js`,
  `storyboard-beat-grid.md`. Photos, seal artwork and the music track are **not** bundled; supply
  your own assets under the same filenames to reproduce it exactly.
