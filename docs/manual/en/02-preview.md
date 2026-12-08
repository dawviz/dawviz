# Studio: preview, styles and song

[Contents](README.md) · [Tiếng Việt](../02-xem-truoc.md)

The **Studio** tab is the main workspace: see what the video will look like, pick a video style, load audio and choose which tracks show (this page), then arrange layers, the Timeline and keyframes ([next page](03-editor.md)). It replaces the **Preview** and **Editor** tabs of earlier versions.

Layout: the **Video styles** column on the left, the video frame in the middle, the **Properties** panel on the right and the **Timeline** under the frame. **Basic** still opens with the Timeline closed: under the frame you get the big transport, the **Scenes row** and the track grid; press **Ctrl+J** to open the Timeline. **Advanced** opens with the Timeline open. Each mode remembers its own panel layout. Dragging, selecting and editing widgets right on the frame works in both modes (Ctrl+Z undoes). In Basic the frame stays clean: only the widget under the pointer and the selected widgets get an outline; Advanced draws a faint outline on every widget. With no widget selected, the Properties panel starts with the **Song** and **Tracks** sections, then the frame sections (size, camera, background…). Before a project is open you only see the big file drop zone in the middle; the columns and the Timeline appear once a project is open.

## Resize and collapse panels

Drag the border between the **Video styles** column, the video frame, the **Properties** panel and the **Timeline** to resize (double-click for the default size). The panel button at the top of each column collapses it into a thin strip with its name running down; click the strip to open it again. Shortcuts: Ctrl+B (Video styles), Ctrl+Alt+B (Properties), Ctrl+J (Timeline). Click a section title to fold that section. Sizes and states are remembered separately for Basic and Advanced.

## Playback

With the Timeline closed, the big transport sits right under the frame. The thin wave line on the scrub bar appears only when audio is loaded and follows the loudness of the audio.

| Button | What it does |
|---|---|
| ⏮ | Back to the start (Home key) |
| « / » | Back or forward one bar (5 seconds if the project has no bars) |
| ▶ | Play or pause (Space) |
| ⟳ | Turn looping on or off; when on, the button is inverted and has a small dot in the corner |
| Seek bar | Drag or click to jump |

Next to the buttons is the musical position (bar, beat, quarter of a beat, for example `036.2.1`), then the current time and the song length. Click the current time to type a time (`1:30`, `90.5`, `1:02:03`, or `+=10` for 10 seconds after the current position) and press Enter: the playhead jumps there (on the compact transport and the Timeline too). Esc to cancel; a wrong time or one past the end turns the box red and the playhead stays put.

You can type into the musical position too: `12` is the start of bar 12, `12.3` is beat 3 of bar 12, `12.3.3` is the third quarter of that beat (like the third number shown). `+=2` moves 2 bars forward, `-=1.2` moves back 1 bar and 2 beats, `+=0.1` moves one beat forward. Bars and beats follow the project's tempo and time signature, even when the time signature changes mid-song; a position past the end stops the playhead at the end. A beat the bar does not have (for example beat 4 in 3/4) turns the box red.

If you click either box while the song plays, the number keeps running until you press a key. Clicking away without typing leaves playback where it is; nothing jumps back. Once you have typed, press Enter or click away to jump.

The seek bar draws the notes of the whole song as thin bars: where the bars are dense, many notes play. The played part turns the accent colour. If the project has markers (song sections), their names show under the seek bar. When the frame is narrow (for example the vertical 9:16 frame), the current time and song length move under the buttons. With the Timeline open the transport is a single compact row across the whole stage area (the same buttons, the musical position in larger type than the time, and the seek bar with its thin wave line when audio is loaded, without section names) to leave more room for the frame and the Timeline.

## Video styles

The left column lists the video styles. Each thumbnail is drawn from your own song (all thumbnails share the same wide frame, whether the style is vertical, square or wide). Click one to switch. A style sets the background colour, the note look, the text and where each block sits on the frame. With many styles the list scrolls on its own inside the column; the buttons below it always stay in view. Under the list, **More in the Library →** opens the [Library](12-library.md) tab to find styles shared by the community. The **Add preset from file** button under the list opens a preset `.json` file or a `.dawviz-preset.zip` pack; a single-preset pack shows the **Open preset pack** box (summary and preview picture) so you can press **Apply** or **Cancel** before anything changes. Details on the [Settings](04-settings.md) page.

Once you change something, the style name shows "edited". Each style keeps its own work in progress: switch to another style and back and your changes are still there. To return a style to its original, hover its tile and press **×**; Ctrl+Z still undoes it. Work in progress on every tile is remembered in this browser (it survives a reload). The duplicate button on a tile makes a new preset from what you see. The **Add preset from file** button under the list adds a preset from a `.json` file (see [Settings](04-settings.md)). **Paste preset** opens a box where you paste a preset's JSON text directly (for example one an AI chatbot wrote for you, see [Using an AI agent](11-ai-agent.md)), then press **Add preset**; warnings and errors show as when opening a file.

**When the video has precomps** (made on the Timeline, see [Precomps](03-editor.md#precomps)): the top of the column has an **Apply to** block that says where a style or preset tile will go. By default it is **Whole video (n scenes)**. To apply to a single scene, select that scene's precomp layer in the Editor tab (exactly one layer, at any depth): **Apply to** then shows the scene name and its time span (for example `0:32–0:48`), and clicking a tile changes only that scene while the rest stays as it is. If the scene shares its content with another scene (a linked copy), it is split into its own copy before the style is applied. Hover over a tile or focus it to preview it on the video frame (a **Preview · name · not applied** label and a dashed outline); move away and the frame goes back. Click **Apply to whole video** to clear the selection. When you apply to the whole video and it has 2 or more scenes, the app asks once before replacing their presets. After applying to a scene, **Back to previous preset (name)** returns the scene to how it was before that apply (remembered for the session only). Everything can be undone with Ctrl+Z, including splitting off the copy and applying (one step). A preset opened from a `.json` file or pasted with **Paste preset** follows the same rule (it is still added to the list; if you cancel the question, nothing changes in the video). For a `.dawviz-preset.zip` pack, the preview dialog shows an **Apply to** line and is the confirmation, so there is no second question.

**Drag onto a scene:** drag a style tile (or one of your presets) and drop it on a scene's bar in the **Scenes row** (the strip right under the big transport; it shows only while the Timeline is closed, because the Timeline already has a Scenes row) to apply that style to that scene only; the scene is selected too, so the **Apply to** block shows its name. One undo step. **Drag into an empty spot to make a new scene:** drop a style tile on an empty part of the Timeline (not on a precomp bar), on an empty part of the Scenes row, or on the seek bar; a dashed line shows where it lands. The **Place in a section** dialog asks which part of the song the new scene covers:

- No phases yet: type a phase name and a **From / To** range. The fields take bars (`17`, `17.1.1`) or a time with a colon (`1:30`); the time they resolve to shows next to them. By default it starts at the bar where you dropped and lasts 8 bars.
- Phases already exist: pick one from the list (the phase under the drop point is picked already; Up / Down to change), or pick **New phase…** and type as above. A phase marked "has a scene" already has exactly one scene covering it: picking it applies the style to that scene instead of adding another.

Press **Place scene**: the new phase (if any) goes on the Phases row, and a scene named after the phase, covering exactly that range, is added just above the existing scenes and selected. If To is before the end of the song, a phase mark is added there so the phase stops in the right place (it takes the name of the phase that held that point). The whole thing is one undo step. While a precomp is open in the Timeline, empty spots do not take drops.

The **Scenes row** appears only when there are two or more scenes that do not overlap: each scene is a bar at its place on the whole song. Click a bar to pick the scene (click again to clear), double-click or use › to open it (the Timeline opens too), and use the Left / Right keys to move between scenes. Picking a scene while the playhead is outside it moves the playhead to the scene's start; hovering a style tile while the target scene is away from the playhead draws the preview at the middle of that scene (the label says "at 0:30") without moving the playhead.

Above the frame you can see its size and shape (for example `1,920 × 1,080 · 16:9`) and the name of the style in use.

## Frame ratio

The **9:16 · 1:1 · 16:9** switch at the top of the frame changes the video's shape: 9:16 for TikTok, Shorts and Reels, 1:1 for a square frame, 16:9 for widescreen. The blocks on the frame scale to the new shape; adjust their positions on the frame if needed. Each video style remembers its own ratio. Press **Undo** to go back.

## Song

The **Song** section on the right shows the file name, format, length, tempo, number of tracks and number of notes.

### Tempo

In Advanced, the **Song** section keeps its details folded: you see one summary line (the audio file name, plus the offset when it is not 0; "No audio" before you load audio). Click that line to open the song facts, **Load audio** and **Offset**; finding a setting opens it too. The tempo table sits in the collapsible **Edit tempo** part inside; it opens by itself when the file has no tempo or you have set your own. In Basic, the **Song** section shows everything as before.

If the file has no tempo (some MIDI files), the app uses 120 BPM for now and says so in the **Song** section; type the real tempo in the **BPM** box and press **Apply tempo**. The song is read again with the new tempo and your other settings stay. **Use the file's tempo** removes the tempo you set.

Advanced mode has a tempo table for songs that change tempo or meter: each row is a position, a BPM and a time signature (for example `3/4`, `6/8`). Type positions as **Time** (`1:30.5`), **Reaper** (`5.3.50`) or **Bar.beat.sixteenth** (`5.3.2`). The tempo you set replaces the tempo in the file entirely.

### Load audio

Click **Load audio** and choose the mix of the song (WAV, MP3, OGG, FLAC or M4A). It plays along with the video. This is optional: without audio the video still plays.

- **Replace audio** chooses another file, **Remove** takes it away.
- If the audio is noticeably longer or shorter than the song, the app tells you. A steady ratio usually means the tempo was read wrong; a big gap may mean the wrong file.
- **Offset** (Advanced): use it when audio and notes don't line up. Type milliseconds or press −/+. Each press is 1 ms; hold Shift for 10 ms, Alt for 100 ms. The line below says how early or late the audio is. The ↺ button next to Offset goes back to 0.

## Tracks

The **Tracks** section lists the tracks that have notes. Choose **List** or **Grid**:

- **List:** one compact row per track in the right column.
- **Grid:** one card per track, under the preview. Pick the number of columns or leave it on Auto. If the window is too narrow, fewer columns are shown and the app tells you.
- The ↺ button next to the layout or the number of columns goes back to the default (List, automatic columns).

For each track:

- **Colour swatch:** change the track's colour in the video. Click it to open the colour picker: type a colour code, set transparency, pick a colour from the screen or reuse a recent one (see [layers, timeline and keyframes](03-editor.md)). **Use project colour** goes back to the original.
- **Eye:** hide or show the track in the video.
- **S (solo):** only soloed tracks are shown.
- The top row (**All tracks**) controls all tracks: the eye hides or shows them all, S clears every solo.
- Under each track name is a strip of thin bars: that track's notes across the whole song, with the played part in the accent colour. It shows at a glance which track plays where. When you open one track's details, the other tracks' strips fade.
- **Quick hide or solo:** press and hold an eye (or S) and drag up or down over other tracks; every track you pass gets the same state as the first one you pressed. The whole drag is one undo step.
- **Reorder** (Basic and Advanced): drag the six-dot handle, or select a row and press Alt+Up / Alt+Down. When notes overlap, the higher track is drawn on top.

Hiding, soloing and reordering only change the video, never your project file.

### Track details

Click a track name (or **Details**) to see its pitch range, fader level, pan, the automation it has and whether it is muted in your DAW.

**Base brightness** (Advanced): by default every note is equally bright. You can make notes brighter or dimmer with the track's volume:

- **Volume:** follows the volume automation in the project, changing through the song.
- **Fader level:** follows the fader position, the same for the whole song.
- **Pan**, **Mute:** experimental.
- **Floor** and **Ceiling** (dB): at or below Floor is darkest, at or above Ceiling is brightest.
- **Min / Max brightness:** limits how dark or bright notes get.
- **Invert:** loud is dark, quiet is bright.
- **Now** shows the track's brightness at the current position.

## A frame that takes too long

If a single frame takes more than 2 seconds to draw (a very heavy scene), playback stops by itself and a message appears at the bottom of the video frame. Hide some layers or reduce particles and glow, then press play again; the message goes away once frames draw quickly again.

If an animation expression fails (for example by dividing by 0), the app turns off just that expression for this session and shows a "Faulty expressions turned off…" strip along the top of the frame; playback carries on. Press **Turn back on** to try again. See Expressions on the [Analysis widgets](10-analysis-widgets.md) page.
