# Case-study asset manifest

The bundled `film.js` / `geo.js` / `content.js` / `storyboard-beat-grid.md` are the complete 43 s
project, but the school-owned media is not redistributed. To reproduce the film exactly,
place these files in `assets/` next to `film.js` (exact names are required):

| File | Used for |
|---|---|
| `crowd.jpg` `crowd2.jpg` `president.jpg` | campus life, graduation, leadership |
| `gate.jpg` `oldgate.jpg` `hall.jpg` `bowen.jpg` `lake.jpg` `ting.jpg` `reading.jpg` `birdseye.jpg` `four.jpg` | the four campus scenes, mosaic tiles, motto backdrops |
| `badge.jpg` | institution badge shot |
| `his0.jpg` … `his6.jpg` | eight history milestones (1963 pause uses a text card) |
| `seal.png` | crest bitmap loaded by `film.js` |
| `wordmark.png` | calligraphic school name |
| `music43hq.m4a` | 43 s music bed (replace with a licensed track) |

`film.js` loads exactly the 22 JPEGs listed in `projectAssets`, plus `seal.png` and
`wordmark.png`. Extra files in the original folder (`seal_white.png`, `credits.json`,
older music cuts) are not read by the bundled code.

Photo, logo and music rights belong to their owners; the skill ships only code and
layout. If you swap in your own images, keep the same aspect handling (`cover`/`fit`
helpers) and re-run the stills QA — crop differences move focal points.
