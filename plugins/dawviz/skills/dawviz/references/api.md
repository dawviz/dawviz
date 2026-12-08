# `window.dawviz` (paths B and C)

Available only when the app address has `?agent=1` (a banner says so). Every method is `async`; results are plain JSON. Every change goes through the same undoable commands as the buttons, so the user sees it and can press Ctrl+Z. Files are passed as a real `File`, or as `{ name, base64 }` / `{ name, text }` when your tool can only send JSON.

| Method | Does | Returns |
|---|---|---|
| `status()` | current state | `{ version, busy (true while a project parses, audio decodes/analyses or a sheet-music layout is being built), project: { name, duration, tracks: [{ id, name, notes }] } \| null, audio, tab (`'build'` \| `'library'` \| `'settings'`), t, playing, videoStyle, styles, userPresets, history, problems }` |
| `loadProject(main, ...extras)` | load a DAW project (`.als .alp .rpp .flp .ptx .ptf .cpr .dawproject .mid` — `.cpr` gives channel names and tempo but no notes yet, Logic Pro as a zipped `.logicx` or its `ProjectData`; extras: external MIDI, schema), waits until parsed | `status()` |
| `loadAudio(file)` | load the mixed audio (WAV, MP3, FLAC, OGG, M4A) | `status()` |
| `getScene()` | the scene in use (preset JSON) | scene |
| `validate(json)` | check a preset without applying it (object or JSON text) | `{ ok: true, warnings: [{ code, message, path }], scene }` or `{ ok: false, error: { code, message, path } }` |
| `setScene(json)` | apply a preset as one undo step | `{ ok, warnings }` or the error |
| `addPreset(json, name?)` | add it to the **Video styles** column (like the + button) and apply it | `status()` |
| `pickStyle(id)` / `pickPreset(id)` | click a built-in style (`status().styles`) / a saved preset (`status().userPresets`) | `status()` |
| `seek(t)`, `play()`, `pause()` | playhead (seconds) | |
| `setTab('build' \| 'library' \| 'settings')` | switch tab (`'preview'` and `'editor'` still work as aliases of `'build'`) | |
| `undo()`, `redo()` | history | `{ canUndo, canRedo, undoLabel }` |
| `frame(t?, width = 960)` | render the frame at `t` (default: playhead); first waits until sheet music is engraved and the audio spectrum/waveform are analysed, so the picture is never an empty score or flat meters | PNG data URL, so you can look at the result |
| `exportVideo({ resolution: 720\|1080\|2160, fps: 24\|30\|60, quality: 'low'\|'medium'\|'high', kind: 'video'\|'png', width?, height?, range?: { start, end }, layers?: string[], download = true })` | export without any save dialog; `download` saves it like the **Save file** button. `width` + `height` (both) replace `resolution`: rounded down to even, short side ≥ 128, long side ≤ 4096; a shape different from the frame is centred with background-colour bars. `range` exports only that section (project seconds). `layers` lists root layer ids to include (`getScene().widgets[].id`; a precomp includes its children); default all | `{ name, bytes, ms, mime }`; `name` is `project_WxH_FPSfps[_0m45s-1m45s].ext` |
| `lastExport()` | the last exported file | `{ name, mime, base64 }` or `null` |

Typical session (Claude in Chrome's JavaScript tool, or `page.evaluate` in Playwright):

```js
await dawviz.status();                       // has the user opened the project yet?
const v = await dawviz.validate(myPreset);   // fix every warning first
await dawviz.setScene(myPreset);
const png = await dawviz.frame(8);           // look at it
await dawviz.exportVideo({ resolution: 1080, fps: 30 });
```

Notes:

- `exportVideo` picks MP4 (H.264 + AAC) when the browser has the encoders, otherwise WebM; check `mime`. Exports run in a worker: a 3-minute 1080p video takes a few minutes. One export at a time per browser.
- `problems` in `status()` are the warnings/errors the app is showing (parse warnings, preset warnings, export issues).
- Path C wraps all of this in `scripts/dawviz.mjs`; run it with `--help`.
