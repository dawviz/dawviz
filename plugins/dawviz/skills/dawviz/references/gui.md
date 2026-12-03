# Driving DawViz by its buttons (path B without JavaScript, and instructions for users)

Button names are shown in English / Vietnamese (the app follows the browser language; the globe menu at the top right switches it). Where you can query the page, prefer the `data-testid` in brackets.

## Top bar

| What | Button | testid |
|---|---|---|
| Load the DAW project | **Open file** / **Mở tệp** (opens the file dialog: the user picks the file) | `file-input` (the hidden `<input type=file>`) |
| Basic / Advanced controls | **Basic · Advanced** / **Cơ bản · Nâng cao** | `mode-switch` |
| Tabs | **Preview · Editor · Library · Settings** / **Xem trước · Chỉnh sửa · Thư viện · Cài đặt** | `#tab-preview`, `#tab-editor`, `#tab-library`, `#tab-settings` |
| Undo / redo | **Undo** / **Hoàn tác**, **Redo** / **Làm lại** (Ctrl+Z, Ctrl+Shift+Z); below 1536 px wide only the curved-arrow icons show (names stay in `aria-label`) | `undo-button`, `redo-button` |
| Export | **Export video** / **Xuất video** (solid ink button; outline only while no project is open) | opens `export-dialog` |

With `?agent=1` a banner under the top bar says an agent can control the window (`agent-banner`). Without it, the very first visit shows a Basic/Advanced choice (`mode-choice`): **I'm new to this / Tôi mới dùng** (Basic) or **I know video editing software / Tôi biết phần mềm dựng video** (Advanced); Esc picks Basic. It is not shown again, and never with `?agent=1`.

**Reset buttons (↺):** every setting row is `label | ↺ | field`. The ↺ is always there: dimmed, disabled and hidden from the accessibility tree (`reset-off`) while the value is the preset's, bright and clickable (`reset`) once changed. Alt + click on the row also resets. **Follow the music quickly** (music-note icon button, `qm-<property path>`) opens a menu above everything (`qm-<recipe>` items, `qm-remove`).

The right-hand panel of Preview and Editor starts with **Find a setting… / Tìm thiết lập…** (`settings-search`): typing keeps only the matching sections and fields, Advanced ones included.

## Preview tab

- **Video styles / Phong cách video** column (`video-styles`, each tile is a `role=radio`): click a tile to apply a style. When the playhead is inside a precomp, the tile applies to that precomp only. The list scrolls on its own; under it **More in the Library → / Xem thêm trong Thư viện →** (`open-library`) switches to the Library tab. Deleting one of your presets (trash on the tile, `preset-delete-<id>`) asks first in the dialog `preset-delete-confirm`: **Delete / Xoá** (its test id ends in -ok) or **Keep / Giữ lại** (ends in -cancel); it cannot be undone.
- **Add preset from file / Thêm preset từ tệp** (`preset-add`): pick a `.json` preset or `.dawviz-preset.zip`. A one-preset `.zip` first opens the **Open preset pack / Mở gói preset** dialog (`pack-preview`: `pack-preview-name`, `-author`, `-license`, `-kind`, `-assets`, optional `pack-preview-image`, warnings `pack-preview-reused` / `-samename` / `-missing`); nothing changes until **Apply / Áp dụng** (`pack-preview-apply`); **Cancel / Huỷ** (`pack-preview-cancel`, or Esc) changes nothing and adds no undo step. `.json` presets and `window.dawviz.addPreset` apply directly, with no dialog.
- **Share as preset… / Chia sẻ thành preset…** (`preset-share`, with suffix `-note-style`/`-easing`/`-particle`/`-note-transition` elsewhere): fills a pack; the checkbox **Include a preview image / Kèm ảnh xem trước** (`share-preview`, on by default) embeds `preview.png` (320×180, drawn by Render Core; for a whole frame it is the open project's current frame).
- **Paste preset / Dán preset** (`preset-paste-open`): a text box (`preset-paste-text`) for the JSON you wrote, then **Add preset / Thêm preset** (`preset-paste-add`). Result text appears in `preset-status`; warnings and errors appear right below it.
- **Song / Bài** section: **Load audio / Nạp âm thanh** (`audio-load`, input `audio-input`) for the mixed audio; **Offset** (`audio-offset`) shifts it in milliseconds. In Advanced mode the section body is folded by default into one summary line (`song-fold`, summary `song-fold-summary`: audio file name + offset); click it, or use `settings-search`, to reach the song facts, `audio-load` and `audio-offset`. Basic mode shows them directly.
- Widget **Settings** section ends with **Reset whole widget / Đặt lại cả widget** (`reset-all`): sets every property of the selected widget back to its type defaults and drops the animation of those properties; id, name, layout, visible range, parent, tracks, effects and motion stay. One Undo step, no confirm dialog; disabled when already at defaults or the layer is locked.
- The frame can shrink to about 200 px wide (was 280) so a 9:16 frame still shrinks when the Timeline or properties panel is widened.
- Transport under the frame: to start (Home), back / forward **one bar** (5 s if the project has no bars), play/pause (`play`, Space), loop (`loop`); musical position `transport-pos` (shows `036.2.1` = bar.beat.quarter; type the same `bar.beat.quarter` (quarter = 1–4) such as `12.3` / `12.3.2`, or `+=2` / `-=1.2` + Enter to jump by bars; also in the compact Editor transport), current time `transport-time` (type a time + Enter to jump; focusing without typing never seeks), length `transport-duration`; the **Seek / Tua** slider covers the 56 px note barcode. In the Editor tab the transport is one compact row across the stage area.

## Editor tab

- Frame in the middle (drag widgets; arrows nudge), **Widget properties / Thuộc tính widget** on the right (`editor-props`), **Timeline & keyframes / Timeline và keyframe** under the frame (`timeline-panel`, breadcrumb `timeline-crumbs`).
- Settings > Stage: checkboxes `proof-toggle`, `hold-stage-toggle` (keep frame size when the properties panel is widened, default on), `hold-stage-timeline-toggle` (keep frame size when the timeline / keyframe panel is made taller; stage area scrolls vertically, default off). UI-only prefs, not in presets.
- Frame size (Advanced, nothing selected; like After Effects Composition Settings): **Size / Cỡ** preset list `frame-preset` (shows `custom` when no preset matches), `frame-width`, `frame-height`, **Lock ratio / Khoá tỉ lệ** `frame-lock` (UI-only, default on), **Swap landscape / portrait** `frame-swap`, reduced ratio text `frame-ratio`. Each action is one Undo step.
- Piano Roll Page mode (Style panel, `PIANO_ROLL` selected, **Scroll mode / Cách nốt chạy** = Page): **Show notes ahead / Hiện nốt trước** slider `st-reveal`; tick box **Fade in as it nears / Đậm dần khi tới gần** `st-reveal-fade` (only visible when Show notes ahead > 0; one Undo step; property `revealFade`).
- Choices in widget **Settings** (2026-12-03): a choice with at most 4 options is a row of `role=radio` buttons, but one with more options, or one that does not fit the panel width, is a select (`role=combobox`, option values are the property values such as `BOKEH`); pick by value, not by the visible label. Labels are short (1–2 words); the explanation of the chosen option is a line under the box (its test id is the box's test id plus -hint; the box points to it with aria-describedby) and each option's title.
- Piano Roll custom note animation (Properties > Settings, `PIANO_ROLL` selected): choose **Custom / Tuỳ chỉnh** in the **Note animation / Hoạt hình của nốt** select; box `nt-editor` shows a looping preview `nt-preview` and four phases (enter, hit, sustain, exit): fields `nt-<phase>-<channel>` with channel `ms` (not for sustain), `scaleX`, `scaleY`, `dx`, `dy`, `opacity`, `rotate`, `ripple` (not for sustain), `glow`; easing select `nt-<phase>-ease` (not for sustain), whose last option **Own curve / Đường cong riêng** shows a Bézier editor `nt-<phase>-curve` (draggable graph plus fields `nt-<phase>-bz0`…`bz3` = x1 y1 x2 y2); `nt-reset` restores the starting values; **Share as preset…** (the usual share button and form, with test ids ending in the suffix `-note-transition`) downloads a `.dawviz-preset.zip` of kind `note-transition`; opening such a pack through **Add preset from file** (`preset-add`) sets the Piano Roll to Custom with that data. Property `transitionCustom` (see preset.md).
- Expression editor (Keyframe inspector, mode **Expression / Biểu thức**, `keyinsp-mode-<mode>` with `expr`): textarea `keyinsp-expr-<path>` (role combobox; typing or Ctrl+Space opens suggestions `keyinsp-expr-suggest`, ↑/↓ pick, Enter/Tab insert, Esc close; with no list open Enter saves, Esc drops the typing), message `keyinsp-expr-msg`, warnings `keyinsp-expr-nolayer` / `keyinsp-expr-cycle`. **Convert to keyframes / Chuyển thành keyframe** (`keyinsp-bake`): `keyinsp-bake-<mode>` with `frame` or `beat`, then `keyinsp-bake-run` (one Undo step; at most 256 keys, tolerance raised if needed).
- Timeline level 1 (`layer-timeline`): layer column (`layers`, one `li[data-layer=<id>]` per layer) and bars (`[data-clip-of=<id>]`).
  - **Add / Thêm** (`layers-add`) adds a widget; menu items are `add-<TYPE>` (for example `add-NOTATION`, `add-NOTE_GRID`); each item carries a lazily drawn preview `<img data-testid="add-preview-<TYPE>">` (sample data, cached per type; absent until drawn, so do not wait for it). Text widgets go through the first item **Text… / Chữ…** (`add-text`): a dialog (`text-dialog`) of templates, one click adds (`text-tpl-<id>`, ids `blank`, `titleArtist`, `noteCount`, `CHORD_DETECTION`, `LYRICS`…). Scissors (`layers-split`, Ctrl+K) splits the selected layers at the playhead. Two frames (`layers-precompose`, Ctrl+G) groups them into a precomp.
  - Drag a bar to move it, its edges to trim, the small squares at its top corners (`fade-in-<id>`, `fade-out-<id>`) to fade.
  - **Phases / Phase** lane: + (`phase-add`) adds a phase at the playhead; markers are `phase-<n>`.
  - **Music / Nhạc** (`music-toggle`) shows note and chord lanes for lining bars up.
- Double-click a bar: its keyframes (level 2, `keyframe-timeline`), or open a precomp. In the right panel: **Keyframes / Keyframe** (`props-open-keys`), **Open precomp / Mở precomp** (`props-open-comp`), **Release precomp / Gỡ precomp** (`props-uncompose`, Ctrl+Shift+G), precomp **Speed / Tốc độ** (%). Esc goes back.

## Library tab (`library`)

Community presets from `dawviz/dawviz-community` (served from the app's own address; every file is SHA-256 checked before use). Status line `library-status` (online / offline copy / unavailable). Category radios `library-kind-<kind>` (kind `all`, `scene`, `note-style`, `easing`, `particle`, `note-transition`, `font`, `background`); search `library-search`; filter radios **All / Installed / Updates**; frame-shape radios `library-aspect-<all|16:9|1:1|…>` (only when the catalogue has video styles); **Preview on / Xem trên** radios `library-view-sample` (**Sample project / Dự án mẫu**) and `library-view-mine` (**My project / Dự án của tôi**, disabled without an open project). Cards `library-card-<CODE>` (codes like `VS-001` video style, `NS-001` note style, `EA` easing, `PA` particles, `NT` note motion, `FO` font, `BG` background) select an item for the detail column (`library-detail`; its picture is `library-preview`). Each card has a lazily drawn picture `library-thumb` (attribute data-state: wait / ready / none) and a trust label `library-trust-<official|reviewed|community>`.
- Video style: **Install / Cài** (`library-install` on the card, `library-detail-install` in details) adds it to **Video styles**; then **Use in project / Áp vào dự án** (`library-apply`) or **Remove / Gỡ** (`library-uninstall`). If the user deletes it in Video styles, Install shows again.
- Note style: **Use in project / Áp vào dự án** (`library-apply-style`) sets the Piano Roll note style (one Undo step; needs an open project).
- Particles and note motion: **Use in project / Áp vào dự án** (`library-apply-effect` on the card, `library-detail-apply` in details) adds a Particles layer / sets the Piano Roll custom note animation (needs an open project).
- Easing curve: **Install / Cài** adds it to the Timeline easing library; **Remove / Gỡ** takes that curve out.
- Font and background: **Install / Cài** adds the checked file to the session assets (needs an open project); background also has **Use as background / Đặt làm ảnh nền** (`library-set-background`) in details; **Remove / Gỡ** drops it from the session assets.
- `window.dawviz.setTab('library')` opens the tab; installing has no API, use the buttons.

## Settings tab

**App appearance**: light/dark/system and the accent colour (**Signal red** default, Studio orange, Brass, Riso pink); on the published site a link **Open DAW Visualizer 1.0 (old interface)** (`open-1-0`) opens `/app/1.0/` (separate saved session; move projects with **Save project pack** / **Open project pack**).

## Export dialog (`export-dialog`)

Pick **Video / PNG**, the size (720p, 1080p, 4K, or **Custom… / Tuỳ chỉnh…** with **Width / Rộng** × **Height / Cao**, `export-custom`), the frame rate, **Whole song / Cả bài** or **A section / Một đoạn** (`export-range`, then the Start/End boxes `export-range-start`, `export-range-end`) and the quality; **Layers / Lớp** (`export-layers`, PNG or Advanced) ticks the layers to include (each `export-layer-<id>` is a `role="checkbox"` button; press and drag across rows to set many). The **File name / Tên tệp** line (`export-filename`) shows the name. Then **Start export / Bắt đầu xuất** (`export-start`). When it is done, **Save file / Lưu tệp** (`export-download`). Chrome may first ask where to save. **Cancel** (`export-cancel`) stops it.

## Steps to give a user (path A)

1. Open DAW Visualizer → **Open file** → choose the project. Optional: **Load audio** in the **Song** section.
2. **Paste preset** in the **Video styles** column → paste the JSON → **Add preset**.
3. Look at it in **Editor** (Timeline shows when each layer appears). Tell me any warning under **Video styles**.
4. **Export video** → **Start export** → **Save file**.
