**English** | [Tiếng Việt](https://github.com/dawviz/dawviz/blob/main/README.vi.md)

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/logo-dark.svg" />
    <img alt="DAW Visualizer logo" src="apps/web/public/logo-light.svg" width="120" />
  </picture>

  <h1>DAW Visualizer</h1>

  <p><strong>Turn your DAW project into a music video: piano roll, sheet music, chords and live analysis, frame-accurate and rendered entirely in your browser.</strong></p>

  <p>
    <a href="https://dawviz.github.io/dawviz/app/"><img src="https://img.shields.io/badge/Open_the_app-dawviz.github.io-FF3B30?style=flat-square&labelColor=121212" alt="Open the app" /></a>
    <a href="https://github.com/dawviz/dawviz/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dawviz/dawviz/ci.yml?branch=main&style=flat-square&label=CI&labelColor=121212" alt="CI" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-3A3A3A?style=flat-square&labelColor=121212" alt="Apache-2.0" /></a>
    <a href="#privacy"><img src="https://img.shields.io/badge/100%25_in_your_browser-3A3A3A?style=flat-square&labelColor=121212" alt="100%25 in your browser" /></a>
    <a href="https://ko-fi.com/sonarx"><img src="https://img.shields.io/badge/Ko--fi-support_the_project-FF3B30?style=flat-square&logo=ko-fi&logoColor=white&labelColor=121212" alt="Ko-fi" /></a>
  </p>
</div>

<div align="center">
  <a href="https://dawviz.github.io/dawviz/app/"><img src="docs/images/readme/showcase.webp" alt="A video made with DAW Visualizer from one of the project's own Reaper sessions" width="100%" /></a>
  <sub>Made in DAW Visualizer from a Reaper project in this repo, with the bundled AI agent skill. No editing outside the app.</sub>
  <br /><br />
  <a href="https://dawviz.github.io/dawviz/app/"><img src="https://img.shields.io/badge/%E2%96%B6_Open_DAW_Visualizer-FF3B30?style=for-the-badge&labelColor=121212" alt="Open DAW Visualizer" height="40" /></a>
</div>

## What it does

Drop in the project you already have. DAW Visualizer reads the notes, tempo, markers and automation straight from the file and turns them into a video you can style, animate and export, without exporting MIDI or rendering stems first.

- **Opens your project as it is.** Ableton Live, Reaper, FL Studio, DAWproject (Bitwig, Studio One), MIDI and karaoke `.kar`; Logic Pro, Pro Tools and Cubase are experimental.
- **Piano roll that feels alive.** Note styles, note motion, glow when a note hits, particles, and a hand-drawn look.
- **Sheet music.** A grand staff written from your tracks; the playing notes light up and grow. Printed, handwritten or classic music fonts, or load your own SMuFL font.
- **Harmony at a glance.** Chord names and degrees, key detection, and a pitch wheel in chromatic or circle-of-fifths order.
- **Analysis widgets.** Tempo, bar and beat, velocity, note density, note grid, drum pads, arrangement overview, section names from your markers, lyrics, automation lanes.
- **Reacts to your mix.** Load the audio and add a spectrum (bars, line or spiral) and meters.
- **A real editor.** Layers and precomps, keyframes with easing curves, After Effects-style expressions, reveal masks, text with live values like `{bpm}` and `{chord}`, and Photoshop (PSD) import.
- **Export up to 4K.** MP4, WebM, MOV or MKV in any aspect ratio, or a transparent PNG sequence to composite in your editor.
- **Community library.** Browse video styles, preview them on your own song, install with one click, and share your own.
- **Works with AI agents.** A skill lets an agent such as Claude Code write a style or drive the app and export the video for you.

## Supported files

| Software | File | Status |
| :--- | :--- | :--- |
| Ableton Live | `.als`, `.alp` | Supported |
| Reaper | `.rpp` | Supported |
| FL Studio 12+ | `.flp` | Supported (Pattern notes on the Playlist) |
| Bitwig, Studio One and others | `.dawproject` | Supported |
| Any DAW | `.mid`, `.midi`, `.kar` | Supported |
| Logic Pro | `.logicx` (zipped) or `ProjectData` | Experimental |
| Pro Tools | `.ptx`, `.ptf` | Experimental (MIDI tracks; set the tempo by hand) |
| Cubase | `.cpr` | Experimental (no notes yet: export DAWproject or MIDI) |

Details and limits: [Opening a project](docs/manual/en/01-open-a-project.md).

## How it works

1. **Open** your project file. No project at hand? Click **Try the sample project**.
2. **Pick a style** in the left column of the Studio tab, or arrange widgets yourself on the frame and the Timeline. Add your mix to make audio widgets move.
3. **Export video**, choosing size, aspect ratio (16:9, 9:16, 1:1…) and format.

New here? Read the [user guide](https://dawviz.github.io/dawviz/).

## Gallery

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/preview-dark.webp" />
  <img alt="The Studio tab: video styles and song" src="docs/images/readme/preview-light.webp" width="100%" />
</picture>

<table>
  <tr>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/editor-dark.webp" />
  <img alt="The Studio tab: layers, timeline and keyframes" src="docs/images/readme/editor-light.webp" width="100%" />
</picture><br /><sub><b>Editor:</b> layers, timeline and keyframes</sub></td>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/library-dark.webp" />
  <img alt="The Library tab" src="docs/images/readme/library-light.webp" width="100%" />
</picture><br /><sub><b>Library:</b> community styles, previewed on your song</sub></td>
  </tr>
  <tr>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/start-dark.webp" />
  <img alt="The start screen" src="docs/images/readme/start-light.webp" width="100%" />
</picture><br /><sub><b>Start:</b> drop a project or try the sample</sub></td>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/settings-dark.webp" />
  <img alt="The Settings tab" src="docs/images/readme/settings-light.webp" width="100%" />
</picture><br /><sub><b>Settings:</b> theme, accent colour, presets</sub></td>
  </tr>
</table>

<sub>Screenshots follow your light or dark theme: switch it to see both.</sub>

## Privacy

**No server. Your files never leave your computer.** Reading the project, analysing the notes, drawing the frames and encoding the video all happen in your browser. Nothing is uploaded and there is no tracking. Your session is saved in the browser, and a Project Pack lets you move a project, with its assets, to another computer.

## Support the project

DAW Visualizer is free, open source and built independently. If it saves you an evening of video editing or makes your track stand out, you can buy me a coffee. It keeps the project going.

<a href="https://ko-fi.com/sonarx"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi" /></a>

## Contributing

No coding needed for most of these:

- **Send a sample project** so more DAW versions open correctly, especially Logic, Pro Tools, Cubase and FL Studio. Use the [sample file form](https://github.com/dawviz/dawviz/issues/new?template=sample-file.yml).
- **Share a style** you made: the **Share as preset…** button, then [dawviz-community](https://github.com/dawviz/dawviz-community).
- **Translate** the app into your language: [docs/I18N.md](docs/I18N.md).
- **Ideas and bugs:** [Discussions](https://github.com/dawviz/dawviz/discussions) and [Issues](https://github.com/dawviz/dawviz/issues).

See [CONTRIBUTING.md](CONTRIBUTING.md). Commits need a DCO sign-off (`git commit -s`).

## For developers

<details>
<summary><strong>Run it locally, project layout, working with AI</strong></summary>

<br />

```bash
npm install            # Node >= 22.18
npm run dev            # the web app (Vite)
npm test               # parsers, Render Core and app logic (no browser needed)
npm run build          # type-check + production build
npm run docs:sync      # split docs, regenerate SKELETON and indexes, check links
```

| Folder | What's inside |
| :--- | :--- |
| `apps/web` | The app: React, TypeScript, Vite, Tailwind |
| `packages/*` | Parsers (project file → Unified AST), `render-core` (a frame is a pure function of time), i18n, expressions |
| `plugins/dawviz` | The AI agent skill. In Claude Code: `/plugin marketplace add dawviz/dawviz` ([guide](docs/manual/en/11-ai-agent.md)) |
| `locales/` | UI strings (en, vi) |
| `docs/` | Product and design docs (Vietnamese), user guide in English and Vietnamese |

Start with [AI_CONTEXT.md](AI_CONTEXT.md), then [ARCHITECTURE.md](ARCHITECTURE.md). What's done and what's next: [PROGRESS.md](PROGRESS.md).

</details>

## License

[Apache License 2.0](LICENSE). © 2026 DAW Visualizer contributors. Credits: [CREDITS.md](CREDITS.md). Community styles and assets carry their own licences.
