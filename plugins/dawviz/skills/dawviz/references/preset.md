# Writing a DawViz preset (scene JSON, schemaVersion 0.15.0)

The preset is the whole video design. The app reads it with a forgiving checker: wrong values fall back to defaults **with a warning**, unknown fields are dropped, and only broken structure is an error. Your goal is a preset with **no warnings**. The full JSON Schema is `presets/schema/scene.schema.json` in the repo; the examples in `../examples/` pass the repo's checker (`npm run preset:check -- --community file.json`; add `--preview out.png` (or `out.gif`, 2.4 s) to also draw a preview with the real Render Core, needs Playwright Chromium; `--known <dir>` warns about assets whose SHA-256 matches existing ones).

## Skeleton

```json
{
  "schemaVersion": "0.15.0",
  "presetName": "My video",
  "author": "",
  "canvas": { "aspectRatio": "9:16", "designWidth": 1080, "designHeight": 1920, "backgroundColor": "#0c0e16", "backgroundImageData": null,
              "snapping": { "gridEnabled": true, "gridSize": 8, "smartGuidesEnabled": true } },
  "phases": [ { "name": "Intro", "start": 0 }, { "name": "Chorus", "start": 42.5 } ],
  "widgets": [ … layers … ],
  "comps": { … precomps … }
}
```

- **Canvas**: points, not pixels (export scales). 9:16 = 1080 × 1920, 16:9 = 1920 × 1080, 1:1 = 1080 × 1080. Any size 256–4096 works.
- **phases**: the song's sections, sorted by `start` (seconds). Each lasts until the next. Used by the text placeholders `{phase}`, `{next_phase}`, `{phase_remaining}`, and shown on the Timeline's Phases lane.
- `textStyles`, `tonic` (0 = C … 11 = B) and `noteNaming` are optional; leave them out unless needed.

## A layer (widget)

```json
{ "id": "title", "type": "TEXT", "name": "Title", "zIndex": 20, "visible": true,
  "layout": { "x": 90, "y": 240, "width": 900, "height": 200, "rotation": 0, "anchor": { "x": 0.5, "y": 0.5 } },
  "trackMappingMode": "ALL", "assignedTrackIndices": [],
  "properties": { "text": "{title}", "align": "center", "style": { "styleId": "title", "size": 110, "color": "#ffffff" } },
  "visibility": { "ranges": [ { "from": 0, "to": 8 } ], "fadeIn": 0.5, "fadeOut": 0.5 } }
```

- `id`: unique in its list, 1–64 characters, **no `/`**. `name`: optional label shown in the layer list (unique, ≤ 60 characters).
- `zIndex`: higher is drawn on top. `layout` is the box in canvas points; `x`, `y` is the top-left corner; `rotation` in degrees around `anchor` (0–1 of the box).
- `properties`: **only the ones you change**. Anything left out gets the widget's default, so a minimal layer is `{ "id", "type", "layout" }`.
- `trackMappingMode`: `ALL` (every visible track), `MANUAL` with `assignedTrackIndices` (track numbers from the project, 0-based), or `AUTO_ASSIGN_FIRST_MELODIC` (first visible non-drum track; `CHORD_DETECTION` prefers a track named piano/keys/guitar).
- `trackRanges` (optional, max 32): change the track set over time. `[{ "from": 0, "to": 30, "tracks": [0, 2] }]` makes the widget use exactly those track numbers in [from, to) seconds (`to` null or missing = to the end). Outside every range the widget follows `trackMappingMode`; overlapping ranges: the earlier `from` wins. Sheet music ignores it.
- `parent`: id of another layer in the same list; the child follows the parent's movement, rotation, scale and opacity changes.
- `blend`: how the layer mixes with what is below: `normal` (default), `multiply`, `screen`, `overlay`, `darken`, `lighten`, `color-dodge`, `color-burn`, `hard-light`, `soft-light`, `difference`, `exclusion`, `hue`, `saturation`, `color`, `luminosity`, `add` (light adds up). A COMP layer passes its mode to inner layers that have none.
- `matte` (0.11.0): `{ "layer": "<id of a layer in the same list>", "mode": "ALPHA" | "ALPHA_INV" | "LUMA" | "LUMA_INV" }`. The layer only shows inside the matte layer (ALPHA: where it is opaque; LUMA: where it is bright; `_INV`: the opposite), and the matte layer is not drawn itself. Same list only (root or the same comp), no COMP layers on either side, no matte on a matte layer, at most 8 matted layers per frame.

### Layer types and the properties worth knowing

| type | what it shows | useful properties (defaults in brackets) |
|---|---|---|
| `PIANO_ROLL` | scrolling notes | `visibleSeconds` [4.3] seconds across the width (the source of truth; in `SCROLL` the scroll speed is `layout.width / visibleSeconds` design pt per second, so a wider widget at the same `visibleSeconds` scrolls faster; the Settings panel shows it as a read-only "Speed ≈ N px/s" and a **Speed** box that just rewrites `visibleSeconds`), `scrollMode` `SCROLL`/`PAGE`, `pitchRangeMode` `CUSTOM`/`FIT_CONTENT` with `pitchMin`/`pitchMax` (MIDI 0–127, default 21–108), `keyboard.enabled`, `playheadPositionRatio` [0.3], `playheadVisible`, `pageUnit` `SECONDS`/`BARS` + `pageBars` [4] and `revealAhead` [0] seconds (with `scrollMode` `PAGE`: notes stay put page by page, only notes starting within `revealAhead` of the playhead show), `revealFade` [false] (0.15.0: with `revealAhead`, upcoming notes blend from `upcomingColor` to `activeColor` as the playhead nears), `noteStyle.base` (colours: `colorMode` `track`/`custom`/`pitch`/`velocity`, for `pitch`/`velocity` an optional two-colour range `gradientFrom`/`gradientTo` [""], per-state `playedColor`/`activeColor`/`upcomingColor`, glow, `cornerRadius`, `heightScale`, bounce `bounceAmount` [0] design pt 0–40 and `bounceMs` [450] 50–2000 (0.15.0: when a note starts its bar dips down by `bounceAmount` then settles back; y only, horizontal flow; 0 = off)); flow angle `flowAngle` [0] (90 = notes fall; add `flowMirror: true` for low notes on the left); playhead `playheadStyle` `LINE`/`DASHED`/`BAND`/`GRADIENT`, `playheadWidth` [2], `playheadColor`, `playheadArrows`, `playheadLength` [1], `playheadGlow` [0], `playheadHit` `OFF`/`FLASH`/`SWELL`; bar grid `grid` `{ bars, beats, numbers, color, opacity }`; keyboard `keyboard.labels` `NONE`/`C`/`WHITE`/`ALL`/`ACTIVE`, `keyboard.scale` `OFF`/`AUTO`/`MAJOR`/`MINOR`, `keyboard.shape` `FLAT`/`ROUNDED` |
| `PIANO_ROLL` | scrolling notes | `visibleSeconds` [4.3] seconds across the width, `scrollMode` `SCROLL`/`PAGE`, `pitchRangeMode` `CUSTOM`/`FIT_CONTENT` with `pitchMin`/`pitchMax` (MIDI 0–127, default 21–108), `keyboard.enabled`, `playheadPositionRatio` [0.3], `playheadVisible`, `pageUnit` `SECONDS`/`BARS` + `pageBars` [4] and `revealAhead` [0] seconds (with `scrollMode` `PAGE`: notes stay put page by page, only notes starting within `revealAhead` of the playhead show), `transition` [`none`] note animation (`none`, `pop-in`, `fade-scale`, `drop-bounce`, `rise-up`, `morph`, `shatter`, `pulse`, `ripple`, or `custom`) and, for `custom`, `transitionCustom` (0.15.0, no expressions): `{ name, license, enter, hit, sustain, exit }`, each phase `{ ms 0–3000, ease (an easing name or `{cubicBezier}`/`{steps}`/`{spring}`/`{curve}`), scaleX 0–4, scaleY 0–4, dx -16…16, dy -16…16 (multiples of the note height), opacity 0–1, rotate -720…720 deg, ripple 0–1, glow 0–1 }` (0.15.0; `ease` may be `{ cubicBezier: [x1, y1, x2, y2] }`, x in 0..1 and y in -1..2, the GUI has a curve editor for it; `ripple`: a ring spreading from the note head in `enter`/`hit` (during `ms`) or from the note end in `exit`, 0 = none, needs `ms` > 0, ignored in `sustain`; `glow`: extra glow of the note at the phase's end value, settles back to 0, needs `noteStyle.base.glow`/`glowRadius` > 0 to be visible; both default 0 when absent); neutral = scale 1, shift 0, opacity 1, rotate 0, ripple 0, glow 0; `enter` starts `ms` before the note and settles to neutral at its start, `hit` starts at the given values and settles to neutral after `ms`, `sustain` oscillates once per beat (its `ms`/`ease` are unused), `exit` goes from neutral to the given values after the note ends; the data is kept when you switch to another template, `revealFade` [false] (0.15.0: with `revealAhead`, upcoming notes blend from `upcomingColor` to `activeColor` as the playhead nears), `noteStyle.base` (colours: `colorMode` `track`/`custom`/`pitch`/`velocity`, for `pitch`/`velocity` an optional two-colour range `gradientFrom`/`gradientTo` [""], per-state `playedColor`/`activeColor`/`upcomingColor`, glow, `cornerRadius`, `heightScale`, bounce `bounceAmount` [0] design pt 0–40 and `bounceMs` [450] 50–2000 (0.15.0: when a note starts its bar dips down by `bounceAmount` then settles back; y only, horizontal flow; 0 = off)); flow angle `flowAngle` [0] (90 = notes fall; add `flowMirror: true` for low notes on the left); playhead `playheadStyle` `LINE`/`DASHED`/`BAND`/`GRADIENT`, `playheadWidth` [2], `playheadColor`, `playheadArrows`, `playheadLength` [1], `playheadGlow` [0], `playheadHit` `OFF`/`FLASH`/`SWELL`; bar grid `grid` `{ bars, beats, numbers, color, opacity }`; keyboard `keyboard.labels` `NONE`/`C`/`WHITE`/`ALL`/`ACTIVE`, `keyboard.scale` `OFF`/`AUTO`/`MAJOR`/`MINOR`, `keyboard.shape` `FLAT`/`ROUNDED` |
| `TEXT` | any text | `text` (with placeholders), `align` `left`/`center`/`right`, `style` `{ styleId, size, color, weight, italic, font }` |
| `TRACK_INFO` | title + artist | `titleText`, `artistText` (empty = from the project), `align` |
| `CHORD_DETECTION` | chord name | `mode` `sustained`/`strike`, `noChordText` ["N.C."], `alwaysShowNotes`, `nameStyle`, `notesStyle` |
| `PROGRESS_BAR` | progress line | `orientation`, `thickness` [12], `progressColor`, `trackColor`, `showTime`, `timeTemplate` ["{elapsed} / {total}"] |
| `TIME_BAR` | time / bar.beat | `showBars`, `barColor` |
| `EVENT_COUNTER` | notes played | `align`, `decimals` |
| `LIVE_TRIGGER` | notes being played | `mode` `list`/`inline`, `template`, `maxLines` |
| `NOTATION` | sheet music | `layoutMode` `PAGES`/`SCROLL` [`PAGES`] (`SCROLL` = the whole song as one long line moving past a fixed playhead), `scrollSpeed` `FOLLOW`/`STEADY` [`FOLLOW`] (0.14.0; only with `SCROLL`: `FOLLOW` glides with the notes, `STEADY` re-spaces the score so each bar's width follows its real duration and moves it at one constant speed for the whole song; notes still reach the playhead on time, the score gets much longer; it also needs `reveal: "WRITE"` + `upcomingOpacity: 0` to look like a ticker where notes appear as they are played), `scrollStretch` [1] (0.15.0; only with `SCROLL` + `STEADY`, 1–6: multiplies the shared px/s speed, so the score scrolls slower and notes sit farther apart; changing it re-engraves), `inkColorLower`/`playedColorLower` [''] (0.15.0: colour of the bass staff in the same widget, so one `GRAND` widget can have a gold treble and a lavender bass), `staffView` `BOTH`/`GRAND`/`TREBLE`/`BASS` [`BOTH`] (`GRAND` = both staves in a fixed window; 0.15.0; only with `SCROLL`: show one staff in a fixed vertical window so the layout does not depend on the project's note range; stack a `TREBLE` and a `BASS` widget, both on all tracks with `splitPitch` 60, to get two separate staves), `scrollAnchor` [0.3] (playhead position across the widget, 0.05–0.95), `barsPerSystem` [2], `inkColor`, `activeColor`; handwriting `reveal` `NONE`/`WRITE` [`NONE`] with `writeMs` [250] (each note is written left to right when its turn comes); erasing `erase` `NONE`/`AFTER`/`RANDOM` [`NONE`], `eraseAfterBars` [1] (bars after the note ends), `eraseAmount` [0.5] (share erased with `RANDOM`), `eraseMs` [400], `eraseStyle` `FADE`/`WIPE`, `eraseSeed` [1] (picks which notes `RANDOM` erases); note ring (0.15.0) `ring` [false] (a thin circle that expands around each playing note head and fades, pure function of time since the note started; no per-note shapes or keyframes needed), `ringSize` [2.4] (final radius as a multiple of the note-head radius, 1–6), `ringMs` [600] (expand + fade time, 50–3000), `ringWidth` [1.2] (stroke, 0.5–6), `ringAlpha` [0.8], `ringColor` [`""` = the playing-note colour] |
| `AUDIO_SPECTRUM` | spectrum (needs audio) | `style` `BARS`/`AREA`/`LINE`/`DOTS`/`SCOPE`/`WAVE`/`METER`, `shape` `LINE`/`CIRCLE`/`SPIRAL`/`PATH` (`SPIRAL`: Archimedean spiral from `radius` [120] to `outerRadius` [300] over `turns` [3] 0.25–20, starting at `startAngle`; `PATH`: bars grow along `path` = `{ d, closed }` in the same format as a `SHAPE` layer's `paths[i]`, coordinates 0..1 of the widget box, ≥ 2 anchors, bars grow to the left of the drawing direction; `METER` always uses a straight line), `sprite` ['' or `sha256:…` session image: draws the bar bodies of `BARS`/`WAVEFORM`], `spriteFit` `STRETCH`/`TILE`, `bars` [48], `color`, `peakCap` (falling caps, `BARS`/`DOTS`), `peakStyle` `LINE`/`DOT`, `capFall` [0.6], `peakHold` [0] (s), `peakGravity` [0], `peakColor` ['' = bar colour] |
| `PARTICLES` | particles on notes | `originX` `NOTE` (sparks where notes hit the playhead) or `AMBIENT` (0.15.0: floating particles born continuously, not tied to notes; `rate` [20] per second 0.5–200, start anywhere in the widget frame, drift by `angle`/`spread`/`speed`/`gravity`, bell-shaped opacity with `fade`, colour = `color`; keep `life` ≤ 10), `sizeSpread` [0] 0–1 (per-particle size factor 1±), `shape` `CIRCLE`/`SQUARE`/`RING` (hollow)/`BOKEH` (see-through disc + bright rim)/`STAR` (0.15.0: 4-point sparkle, two thin crossed strokes ~2.2× size + a centre dot; works with note particles too), `twinkle` [0] 0–1 (0.15.0: opacity × 1 − twinkle·(0.5 − 0.5·sin(2π·(age·hz + phase))), hz = `twinkleHz` [1.5] 0.2–8 ±30% and phase random but fixed per particle), `fadeIn` [0.15] 0.05–0.9 (0.15.0, AMBIENT with `fade`: share of the life spent brightening; the rest fades out). Starry sky: `originX` `AMBIENT`, `speed` 0, `gravity` 0, `angle` 0, `life` 6–9, `rate` 20, `sizeStart`/`sizeEnd` 3, `sizeSpread` 0.8, `twinkle` 0.6, `color` `#dbe8ff`. Snow: `originX` `AMBIENT`, `rate` 30, `life` 10, `speed` 15, `gravity` 4, `sizeStart`/`sizeEnd` 4 |
| `VECTORSCOPE` | stereo goniometer, needs audio; each (L, R) sample is a point (x = (R-L)/√2, y = (L+R)/√2), so mono is an upright line (0.15.0) | `style` `LINE`/`DOTS`, `trailMs` [60] (10-500; older samples fade), `gain` [2] (0.5-8), `color`, `opacity`, `lineWidth` [1.5], `glow`, `frame` (thin square), `crosshair` (faint axes) |
| `PARTICLES` | particles on notes | `originX` `NOTE` (sparks where notes hit the playhead) |
| `PANEL` | frame with a number, a title and a bottom row of figures | `number`, `title`, `numberColor`, `frame` [true], `frameColor`, `frameWidth`, `fillColor`, `fillAlpha`, `stats` `[{ "label": "BAR", "value": "{bar}.{beat}" }]` (max 6; `value` takes placeholders) |
| `DEGREE` | strip of chord blocks as degrees (I, V, vi…) | `windowBars` [8], `resolution` `BAR`/`HALF`/`BEAT`/`CHANGE` [`BAR`], `showDetail`, `showFunction` (T/SD/D strip), `showBars`, `romanStyle` `SUFFIX`/`CASE`, `keyWindowSec` [16], `labelAlign` `START`/`CENTER`/`END` [`CENTER`] (text position in the block), `labelSticky` [true] (text sticks to the left edge while a block scrolls out), `showChordName` [false] (two-tier block: degree large, chord name small below), `accentColor`, `blockColor`, `tonicColor`, `subdominantColor`, `dominantColor`, `pastAlpha` |
| `NOTE_GRID` | note grid: rows × time (replaces the old `DENSITY`, `ARRANGEMENT`, `DOTS`, which still load and are converted) | `rows` `TRACK`/`PITCH` [TRACK], `span` `SONG` (whole song, cells light where a note starts)/`WINDOW` (scrolls around the playhead, cells light for the whole note) [SONG], `light` `NOTES`/`DENSITY`/`VELOCITY` [NOTES] (the last two go from `minAlpha` to full), `shape` `FILL`/`SQUARE`/`ROUND`/`BAR` [FILL], `cols` [160], `smooth` [true] (WINDOW: glide instead of stepping a column at a time; presets converted from the old dot grid keep `false`), `grid` `4`/`8`/`16`/`32` and `playheadRatio` (WINDOW), `maxRows` [32], `pitchRangeMode` `FIT_CONTENT`/`CUSTOM` with `pitchMin`/`pitchMax` (PITCH), `dotSize`, `cellGap`, `rowGap`, `activeScale`, `colorMode` `TRACK`/`SOLID`, `color`, `upcomingAlpha`, `emptyColor` (empty = row colour), `emptyColorB`, `emptyAlpha` [0], `velocitySize`/`velocityMin`, `beatLines`, `rowLabels` (track names or C note names), `playheadMark` `LINE`/`COLUMN`, `playheadColor`, `playheadWidth`, `showPolyphony` with `polyTemplate` (`{poly}`). Old look: dot grid = `rows: "PITCH", span: "WINDOW", shape: "ROUND", playheadMark: "COLUMN", rowGap: 0` |
| `STEMS` | one row of waveform per track, built from its notes (no audio; 0.15.0): each selected track (`trackMappingMode`) is a row, in project order | `maxRows` [12] (1–32), `windowSec` [20] (2–120), `playheadRatio` [0.62], `cols` [200] (40–600), `texture` [0.35] (0–1, low-frequency noise on the wave), `colorMode` `ACCENT`/`TRACK` [ACCENT], `activeColor` [`#ff3d8b`] (row with a note sounding, played part), `playedColor` [`#8e8e9b`] (other rows), `upcomingColor` ['' = row colour], `upcomingAlpha` [0.45], `rowGap` [6], `labels` `NONE`/`SHORT` (3 capital letters)/`FULL` [SHORT], `labelWidth` [56], `labelStyle`, `labelSize` [0 = from style], `playhead` [true], `playheadColor`, `playheadWidth`. Amplitude per column = sum of (velocity/127) of sounding notes, soft-saturated (1 − e^−x); at most 3 primitives per row |
| `PITCH_WHEEL` extras | the wheel can show degrees, circles, a progress ring | `labels` `NAMES`/`DEGREES`, `nodeShape` `TILE`/`CIRCLE`, `polygon` (join sounding notes) with `polygonColor`/`polygonAlpha`, `progress` `OFF`/`BAR`/`SONG` with `progressColor`/`progressWidth`, `beatMarks`, `rootColor` (ring on the bass note), `glow` 0–1 (halo on lit cells; not the polygon or ring) with `glowColor` (empty = lit colour), `chordAs` `NAME`/`DEGREE`, `romanStyle`, `subTemplate` (line under the chord, placeholders ok, e.g. `"BAR {bar}"`) |
| `AUTOMATION` property `lane` takes a lane id (`volume`, `pan`, `cc1`, `pitchBend`…); see below. | `SECTION`, `LYRICS`, `TEMPO_INFO`, `BAR_BEAT`, `KEY_SCALE`, `VELOCITY`, `PITCH_WHEEL`, `DRUM_PAD`, `AUTOMATION` | analysis widgets | leave properties out at first |

`IMAGE` needs an image file the user adds in the app; do not use it in a preset you write. `SHAPE` needs no file: `kind` `RECT|ELLIPSE|POLYGON|STAR|LINE|PATH`, `radius` (rect corners), `sides` (3–24), `innerRatio` (star), `paths` (PATH: `[{ d: [x, y, inX, inY, outX, outY, …], closed }]`, 0..1 of the layer box), `fill: { color, gradient }` (`color: ''` = no fill; gradient like text: `{ kind: 'linear'|'radial', angle, stops: [{ at, color }…] }` or `null`), `stroke: { width, color, cap, join, dash: [] }`, `trim: { start, end, offset }` (0..1; animate `trim.end` with `progress` for a progress bar/ring), `glow` (0–1), `glowColor`, `glowRadius`, `repeat` `NONE|GRID|RADIAL` with `cols`, `rows`, `count`, `falloff`.

**Placeholders** in any text: `{title}` `{artist}` `{time}` `{elapsed}` `{remaining}` `{total_time}` `{bpm}` `{bar}` `{beat}` `{sig}` `{chord}` `{bass}` `{notes}` `{played}` `{total}` `{pct}` `{events}` `{phase}` `{next_phase}` `{phase_elapsed}` `{phase_remaining}` `{phase_no}` `{degree}` `{next_chord}` `{next_degree}` `{chord_count}` `{key}` `{lows}` `{mids}` `{highs}` `{level}` `{level_avg}` `{peak_db}` `{lufs_m}` `{lufs_s}` `{lufs_i}` `{correlation}` `{width}`. Notes: `{degree}`/`{key}` use `tonic` if set, else the key detected over 16 s; `{lows}` (< 250 Hz), `{mids}`, `{highs}` (> 4 kHz) `{correlation}` (L/R correlation over 400 ms, -1…1, 2 decimals; needs stereo audio), `{width}` (0 mono … 1 out of phase) and the level values need audio and show "—" without it; `{level}`/`{level_avg}`/`{peak_db}` are dBFS from RMS over 400 ms, **not LUFS**; for real loudness (ITU-R BS.1770 K-weighting, EBU R128 gating) use `{lufs_m}` (momentary, 400 ms), `{lufs_s}` (short-term, 3 s) and `{lufs_i}` (integrated from the start up to now), one decimal, "—" when there is no audio or it is below −70 LUFS (0.15.0). Formats: `{bpm:0}`, `{remaining:m:ss}`. Unknown names give a warning.

## When a layer appears: `visibility`

```json
"visibility": { "ranges": [ { "from": 8, "to": 40 }, { "from": 60, "to": null } ], "fadeIn": 0.5, "fadeOut": 0.5 }
```

- Seconds; `to: null` = until the end. Leave `visibility` out to show the layer for the whole song. Up to 32 ranges; `to` must be after `from`.
- `fadeIn`/`fadeOut` (0–30 s) apply at the edges of every range. These are the bars and fade handles on the Timeline.

## Colours

A colour is `#rrggbb`, or `#rrggbbaa` when it should be translucent (`aa` is the alpha, `ff` opaque). Both forms are accepted for widget, text and note colours; `canvas.backgroundColor` stays `#rrggbb`. A preset with only `#rrggbb` renders exactly as before.

## Animation

**Keyframes** (`animate`, path → track). Paths: `layout.x`, `layout.y`, `layout.width`, `layout.height`, `layout.rotation`, `opacity` (0–1), `scale` (percent, 100 = normal), and number/colour properties by name (e.g. `color`, `thickness`, `glow`).

```json
"animate": {
  "opacity": { "keys": [ { "at": { "sec": 8 }, "value": 0 }, { "at": { "sec": 9 }, "value": 1, "ease": "easeOutCubic" } ] },
  "scale":   { "keys": [ { "at": { "bar": 17 }, "value": 100 }, { "at": { "bar": 17, "beat": 3 }, "value": 120, "interp": "smooth" } ] }
}
```

- `at`: `{ "sec": s }`, or musical `{ "bar": n, "beat": b }` (1-based), `{ "beat": n }` (0-based), `{ "tick": n }`. Musical times follow tempo changes.
- `ease` (on the key you arrive at): a name — `linear`, `easeIn|Out|InOut` + `Sine|Quad|Cubic|Quart|Quint|Expo|Circ|Back|Elastic|Bounce` (e.g. `easeOutCubic`), `hold` — or an object: `{ "cubicBezier": [x1, y1, x2, y2] }`, `{ "steps": 4 }`, `{ "spring": { "stiffness": 170, "damping": 26 } }`. Anything else falls back to linear with a warning. `interp`: `linear` (default), `hold` (jump), `smooth`.
- Up to 24 animated paths per layer, 256 keys each.

**Follow the music** instead of keyframes: `{ "bind": "<source>", "from": [a, b], "to": [c, d] }` maps the source range to the value range. Sources: `beat.phase`, `bar.phase` (0→1 each beat/bar), `progress` (song 0→1), `notes.count`, `notes.velocity`, `note.hit` (jumps on each note then decays), `track.volume`, `track.pan`, `audio.level`, `audio.bass` (20–250 Hz), `audio.mid` (250 Hz–2 kHz), `audio.high` (2–16 kHz) (these four need audio), `note.hit.low` (below C3), `note.hit.mid` (C3–B4), `note.hit.high` (C5 and up), and `track.automation.<id>` for any lane of the project (0→1 by lane kind; ids: `cc1`, `cc11`, `pitchBend` from MIDI, plus `volume`, `pan`, `mute`).

**Expressions** (number, colour and on/off paths; not choices or text): `{ "expr": "0.5 + note.velocity / 127 * (1 + 0.3 * sin(beat.phase * TAU))" }`. A small safe language: numbers, `#rrggbb` colours, `[x, y]`, `+ - * / % **`, comparisons, `&& || !`, `? :`, `let name = …;` (≤ 16), `// comments`; ≤ 2,000 characters. Variables: `t`, `time.sec|progress|duration`, `beat.phase|index`, `bar.phase|index|bpm`, `notes.count`, `note.velocity|pitch|hit|active`, `note.sinceEnd` (seconds since the latest note ended; 1000000 before any note ends), `note.hit.low|mid|high`, `track.volume|pan`, `audio.level|bass|mid|high`, `value` (the static value), `width`, `height`, `seed`, and `layer.<layer>.x|y|width|height|rotation|opacity|scale`: the current (animated) value of another layer, `<layer>` = its id or name with anything but letters/digits turned into `_` (`piano-roll-1` → `layer.piano_roll_1.x`, "Title 2" → `layer.Title_2.x`); a missing layer reads 0, and a layer that reads back the one reading it (a loop, or itself) gets that layer's static value and the expression is reported `ERR_EXPR_CYCLE`. Functions: `abs sign floor ceil round fract sqrt exp log sin cos tan asin acos atan atan2 pow mod min max clamp step smoothstep map linear ease(x, "easeOutCubic") random noise wiggle oscillate pick loop valueAt beatsToSec secToBeats rgb hsl oklch mix lerp lighten darken saturate hue alpha vec length normalize dot rotate`, constants `PI`, `TAU`. A wrong expression is dropped with a warning when the preset loads; `npm run preset:check` compiles every expression. In the app the Expression editor can **Convert to keyframes** (bake) when a preset must not use expressions.

**Motion** (entrance, exit, loop) for any layer:

```json
"motion": { "enter": { "effect": "slide-from-bottom", "sec": 0.6, "ease": "easeOutCubic" },
            "exit": { "effect": "fade", "sec": 0.4, "ease": "easeInCubic" },
            "loop": { "effect": "breathe", "amount": 0.1, "every": 1, "unit": "BEATS" } }
```

Enter/exit effects: `fade`, `slide-from-left`, `slide-from-right`, `slide-from-top`, `slide-from-bottom`, `pop`, `zoom`, `drop`, `spin`, `bounce-in`, `overshoot`, `spring`, `anticipate` (these four have their own curve and ignore `ease`; the exit plays it in reverse), `wipe-right`, `wipe-left`, `wipe-down`, `wipe-up`, `clock-wipe`, `iris` (reveal through a mask that follows `ease`; the exit plays it in reverse, so a widget that wipes in left to right wipes out right to left); they play at the start/end of each visibility range. Loops: `breathe`, `float`, `sway`, `pulse`, `blink`, `wobble`, `wiggle`, `oscillate`, `shake`, `squash`, `bounce`. Use `null` for a part you do not want.

**Effects** (0.13.0) for any layer: `"effects": { "blur": 0, "brightness": 1, "contrast": 1, "saturate": 1, "hue": 0, "vignette": 0, "flash": null, "reflect": null }` — all optional, neutral values shown. `blur` is in canvas pt (0–100), `brightness`/`contrast`/`saturate` 0–3 (1 = unchanged), `hue` −180…180°, `vignette` 0–1 (black shade from the edges inward, inside the layer's frame), `flash` = `{ "amount": 0–1, "every": n, "unit": "BEATS"|"SECONDS" }` (brightness jumps at the start of each cycle and fades). `reflect` (0.15.0) = `{ "opacity": 0–1 (0.35), "length": 0.05–1 (0.5), "gap": −50…200 pt (0) }` draws a vertically flipped copy of the whole layer (after its filters, clipped to the widget's frame) under the widget's bottom edge, fading linearly from `opacity` to 0 over `length` × the widget height, `gap` pt below the edge (negative = overlapping); `null` = none. For a rotated layer the mirror is about the bottom of its rotated bounding box and stays vertical on screen; it needs the offscreen canvas (browser/export have it). The filters are drawn for the whole layer with `ctx.filter`, which Safari lacks (skipped there). Animate them like any number: `"animate": { "effects.brightness": { "bind": "beat.phase", "from": [0, 1], "to": [1.6, 1] } }` (paths: `effects.blur|brightness|contrast|saturate|hue|vignette|reflect.opacity`; animating `effects.reflect.opacity` turns the reflection on with the defaults if the layer has none).

**Camera** (0.12.0), on the canvas: `"canvas": { …, "camera": { "zoom": 1.2, "x": 0, "y": 0, "rotation": 0, "drift": { "to": { "zoom": 1.5, "x": 0.1, "y": 0, "rotation": 0 }, "sec": 0, "ease": "easeInOutSine" }, "shake": { "amount": 0.3, "every": 1, "unit": "BEATS" } } }`. `zoom` 1–4, `x`/`y` −1…1 of the frame (positive = look right/down), `rotation` −45…45°. `drift` moves the camera from this pose to `to` over `sec` seconds from the start (0 = the whole song); `shake` jolts it every cycle and settles. The Edit tab draws without the camera; Preview and export include it.

## Precomps (groups with their own timeline)

A precomp is a list of layers stored once in `comps` and placed on the timeline by a layer of type `COMP`:

```json
"widgets": [
  { "id": "intro", "type": "COMP", "name": "Intro", "zIndex": 50, "visible": true,
    "layout": { "x": 0, "y": 0, "width": 1920, "height": 1080, "rotation": 0, "anchor": { "x": 0.5, "y": 0.5 } },
    "trackMappingMode": "ALL", "assignedTrackIndices": [],
    "properties": { "comp": "intro", "start": 0, "speed": 1 },
    "visibility": { "ranges": [ { "from": 0, "to": 8 } ], "fadeIn": 0.6, "fadeOut": 0.8 } }
],
"comps": { "intro": { "name": "Intro", "widgets": [ … layers of the intro … ] } }
```

- The COMP layer is always the size of the canvas (`layout.width/height` = canvas). Move, rotate, fade, `scale` (keyframes), `motion` and `visibility` on it apply to everything inside.
- Inside the comp, times count from the comp's `start` (seconds on the parent timeline), multiplied by `speed` (0.1–10). Musical keyframes, notes and chords still follow the song.
- Comps can contain COMP layers (up to 4 levels, no loops). One comp may be placed by several COMP layers.
- Limits: 32 comps, 64 layers per list, 512 layers once everything is expanded.
- Good uses: an intro card group, one look per section of the song (one precomp per section, each with its own range).

## Checklist before handing over

1. `schemaVersion` is `"0.15.0"`, `canvas` matches the shape the user wants.
2. Every `id` is unique in its list and has no `/`; every `parent` and every COMP `properties.comp` exists.
3. Every layer box is inside the canvas (unless it slides in on purpose); nothing important overlaps.
4. Text has a size and a colour that reads on the background; placeholders are from the list above.
5. Visibility ranges and keyframes are in seconds within the song length; phases are sorted.
6. No URLs, file paths or the user's private data in the preset.
7. Path B/C: `validate()` returned `ok: true` and no warnings; you looked at frames at the start of every section.
