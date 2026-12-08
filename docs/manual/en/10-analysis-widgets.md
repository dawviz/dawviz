# Analysis widgets

Besides the Piano roll and the text widgets, the Studio tab has twelve widgets that show what is going on in the song. Add them with **Add** at the top left of the Timeline; adjust them in the widget's **Settings**.

| Widget | Shows |
|---|---|
| **Tempo & time signature** | The current BPM and time signature, the tempo curve of the whole song, and a flash when tempo or time signature changes. |
| **Bar & beat** | The position as `002.2.50` (bar.beat.hundredths) or `002.2.3` (sixteenths), with a dot for each beat. |
| **Key** | The key now playing (for example "C major") and how sure the guess is, from the notes of the last few seconds. |
| **Velocity** | A level bar per track (jumps on each note, then fades), or a histogram of velocities. |
| **Pitch wheel** | 12 cells for the 12 notes; the cells of the sounding notes light up; the chord shows in the middle. Order them by semitone or as the circle of fifths. See [Pitch wheel: more options](#pitch-wheel-more-options). |
| **Drum pads** | A grid of pads for the drum track: a pad lights when a note hits, labelled with GM drum names (Kick, Snare, HH Closed…). |
| **Section name** | The current section (Intro, Verse…) and the next one. |
| **Lyrics** | The line being sung, the syllables already sung brighter; the next line small underneath. |
| **Automation** | The automation line of one lane (volume, pan, or MIDI CC and pitch bend) over time, with its current value. |
| **Panel frame** | A frame with a number, a title and a small row of figures at the bottom, for building other widgets into one board. |
| **Chord degrees** | A strip of chord blocks shown as degrees (I, V, vi…), the block being played shown bold. |
| **Note grid** | A grid over time: each row is a track or a pitch, a cell lights where there is a note, darker by density or velocity; shows the whole song or the part around the playhead. See [Note grid](#note-grid). |
| **Stem waves** | One row of waveform per track, built from its notes (no audio needed), with a 3-letter capital label on the right; the row with a note sounding is highlighted. See [Stem waves](#stem-waves) (0.15.0). |

## Panel frame, Chord degrees

These two, with the Note grid, build an analysis board. A ready example: the `analysis-dashboard-16x9` preset.

**Panel frame.** In **Settings**: **Number**, **Title**, **Number colour**; turn on the tick box in the **Frame** group title, then set **Frame colour**, **Frame width**, **Fill colour** and **Fill opacity**. The bottom row has up to six columns (**Column 1** to **Column 6**), each with a **Label** and a **Value**; **Value** accepts [placeholders](08-placeholders.md), for example `{bpm}`. A column with both boxes empty is not shown. The **Hand-drawn** group makes the frame and fill wave slightly as if drawn by hand (see [Hand-drawn](03-editor.md#hand-drawn)).

**Chord degrees.** The key comes from the tonic you set in the Studio tab; if none is set, the widget finds the key in **Look-back window (s)**. Settings:

- **Bars shown** and **Playhead position**.
- **One chord per**: **Bar**, **Half bar**, **Beat** or **Every change**. Per bar keeps blocks tidy, so busy music does not break into slivers.
- **Degree style**: `VIm7` or `vi7`.
- **Text in block**: **Start**, **Middle** or **End** of the block. With **Keep text in view** on, when a block scrolls out past the left edge, its text stops at the left edge and follows the block until the block ends, like clip names in a DAW. With **End** chosen this box hides, since the text already sticks to the block's right edge.
- **Chord name under the degree**: each block of the main row gets two tiers, the degree large and the chord name small below it (once the key is known and the block is tall enough).
- **Second row** and **Function strip** are groups with a tick box in their title; together with **Bar numbers** they switch each part on or off. The function strip uses **Tonic colour (T)**, **Subdominant colour (SD)** and **Dominant colour (D)**.
- **Current chord colour**, **Current chord text colour**, **Block colour**, **Second row colour**, **Opacity of played chords**, **Gap between blocks**.

## Note grid

The Note grid draws a grid: each row is a track or a pitch, each column a stretch of time, and a cell lights where there is a note. It replaces the three older widgets **Note density**, **Arrangement overview** and **Dot grid**: presets that use them still open, turn into a Note grid and look the same as before.

The three main choices in **Settings**:

- **Rows by**: **Track** (one row per track, up to **Most rows** tracks) or **Pitch** (one row per pitch, drum tracks left out). With **Pitch**, the **Pitch range** group offers **Fit notes** or **Custom** (**Lowest note (MIDI)**, **Highest note (MIDI)**); with a range wider than **Most rows**, several pitches share a row.
- **Shows**: **Whole song** (**Columns** split the song evenly; a cell lights when a note starts in its column) or **Around the playhead** (each column is one step of the **Grid**, 1/4, 1/8, 1/16 or 1/32; the grid scrolls with the music while the playhead stays at **Playhead position**; a cell stays lit for the whole note).
- **Cells light by**: **Any note** (all the same), **Density** (cells with more notes are darker) or **Velocity** (louder notes are darker). The last two go from **Faintest cell** to full.

The **Cells** group: **Cell shape** is **Filled cell**, **Square dot**, **Round dot** or **Joined bar** (lit cells next to each other join into one bar); **Dot size, bar thickness**; dots also have **Size of notes at the playhead** and **Dot size by velocity** (the softest note shrinks to **Dot size at lowest velocity**).

The **Colour** group: **Track colour** or **One colour**, **Opacity of the part to come**, **Empty cell colour** (leave empty to use the row's colour), **Empty cell colour at the bottom** (a top-to-bottom blend), **Empty cell opacity** (0 draws no empty cells).

Also: the **Grid** group (only **Around the playhead**: **Scroll smoothly** makes the grid glide like the Piano roll, off makes it step one column at a time; **Beat lines**), the **Labels** group (**Row labels on the left**: track names, or C note names when rows are by pitch), the **Playhead** group (**Playhead colour**, **Playhead style** **Line** or **Column box**, **Playhead width**) and the **Notes sounding** group (a line of text above the grid, `Voices: {poly}` by default). Boxes that have no effect with the current choices are hidden.

To get the look of an older widget:

| Like | Set |
|---|---|
| Note density | **Track**, **Whole song**, **Density**, **Filled cell**, **Notes sounding** on |
| Arrangement overview | **Track**, **Whole song**, **Any note**, **Filled cell** |
| Dot grid | **Pitch**, **Around the playhead**, **Any note**, **Round dot**, **Playhead style** **Column box** |

## Stem waves

Stem waves draws each track as a row of waveform, like the STEMS panel of the reference video. There is only one audio file, so each "stem" here is a track of the project, and its wave is built from the track's **notes** (the velocity of the notes sounding), with no audio needed. Pick the tracks under **Advanced**; each picked track is one row, in project order (0.15.0).

Under **Settings**:

- **Most rows** (1 to 32; extra tracks are left out), **Window (seconds)** (the stretch of time shown around the playhead), **Wave texture** (0 is a smooth outline).
- The **Colour** group: **Highlight** (a row with a note sounding uses **Colour of rows with a note sounding**, the others use **Colour of the other rows**, usually grey) or **Track colour**; the part to come is fainter by **Opacity of the part to come**, and can have its own **Colour of the part to come**.
- The **Labels** group: **Label on the right** is **None**, **Short** (the first 3 letters of the track name, in capitals) or **Full name** (the full track name, cut to **Label width**); **Label size**.
- The **Playhead** group: switch it on, then set **Playhead colour** and **Playhead width**. **Playhead position**, **Columns** and **Gap between rows** are under **Advanced**.

## Pitch wheel: more options

In the Pitch wheel's **Settings**:

- **Labels**: **Note names** or **Degrees** (I, V…) relative to the key. **Degree style** switches `VIm7` to `vi7`.
- **Shape**: **Tiles** (as before) or **Circles**.
- **Join sounding notes**: draws a shape joining the sounding notes; set **Shape colour** and **Shape fill opacity**.
- **Progress ring**: **Off**, **Bar** or **Whole song**; set **Progress colour** and **Progress width**.
- **Beat numbers around the ring**: shows the beat numbers, the current beat in the progress colour.
- **Bass note ring colour**: circles the lowest sounding note; leave empty for no ring.
- **Middle shows**: **Chord name** or **Chord degree**. The name and degree in the middle always match the Chord widget (Held mode), `{chord}` and `{degree}` when they read the same tracks. The cells light up with the notes sounding at that instant, so a very short extra note (under 80 ms) can light a cell without changing the name in the middle. The degree follows the key at the moment the chord starts and stays the same until the chord ends.
- **Line under the chord**: small text under the chord; placeholders work, for example `BAR {bar}`.
- **Glow**: **Strength** makes the lit cells glow (0 is off); leave **Glow colour** empty to use the lit colour. The joining shape and the progress ring do not glow.

## Where the data comes from

- **Section name** uses the project's markers: Reaper (`MARKER` and regions), Ableton (Locators), DAWproject (Markers), MIDI (Marker). With no markers the widget uses the **Phases** you set in the Studio tab when no widget is selected.
- **Lyrics** come from MIDI (Lyric events, or karaoke-style Text events from a `.kar`). A new line starts at `/` or `\`, after a long pause, or when a line gets too long. With no lyrics the widget shows nothing.
- **Automation** comes from Reaper volume and pan envelopes, Ableton track volume and pan automation, and DAWproject Points. FL Studio gives channel volume and pan. In a MIDI file, every Control Change (Mod Wheel, Expression, Sustain, Cutoff…) and Pitch Bend becomes its own lane, named like "Mod Wheel (CC1)" or "Pitch Bend". In the widget's **Settings**, the **Lane** box lists the project's lanes by name; a lane the project lacks is kept and marked "not in this project". A track without that lane draws nothing. The same lanes work in **Follow the music** (source "Lane: …") to drive any widget's property.
- **Drum pads** takes only tracks with notes on MIDI channel 10 or a name with "Drums"; set **Tracks** to "All tracks" to include others.
- **Chord:** when **Tracks** is "First melodic track" (the Chord widget's default), the widget prefers a track named Piano, Keys/Keyboard or Guitar; otherwise it takes the first melodic track. To use another, pick tracks by hand under **Advanced**.
- The widgets that read notes (Key, Velocity, Pitch wheel, Note grid, Stem waves, Drum pads, Automation) have a track picker under **Advanced**.

## Note names

With no widget selected, the **Note names** section changes the names of notes and chords in every widget at once:

- **Names**: letters (C D E), solfège (Do Re Mi) or German (H for B, Cis, Es).
- **Black keys**: written as sharps (C♯) or flats (D♭).
- **Write # and b instead of ♯ and ♭**: turn on if your font lacks those two characters.
- **Middle C**: C4 (standard) or C3 (Yamaha style).

Leave it on "Default" to keep the names as before.

## Tips

- The text in these widgets is a template with placeholders, as in [Inserting live values into text](08-placeholders.md). For example Key uses `{key}`, `{scale}`, `{confidence}`; Section name uses `{section}`, `{next}`, `{next_in}`, `{section_no}`, `{section_elapsed}`; the Note grid's notes-sounding line uses `{poly}`.
- Level placeholders (`{level}`…) need an audio file; with no audio they show "—".
- The words "major" and "minor" in the Key widget are text you can edit (Advanced), so you can change them to your own language.
- The Studio frame and the exported video are identical: these widgets depend only on the moment being shown.

## Motion for every widget

Not only the analysis widgets: **every widget** (Piano roll, text, spectrum, particles, sheet music…) has a **Motion** section when you select it in the Studio tab.

- **Entrance** runs at the start of each of the widget's display ranges (the widget's bars on the Timeline, see [Display range](03-editor.md#display-range)); a widget with no range runs it at the start of the song. Pick a style (fade, slide from the left/right/top/bottom, pop, zoom, drop, spin, bounce in, overshoot and settle, spring, wind up then slide in, or a mask reveal: wipe left to right, right to left, top to bottom, bottom to top, clock wipe, iris) and a length in seconds.
- **Exit** runs just before the end of the display range, with the same styles. Bounce, overshoot, spring and the mask reveals play in reverse on exit (a wipe from left to right closes from right to left); bounce, overshoot, spring and wind up have their own curve, so they ignore the easing field.
- **Repeating**: breathe, float, sway, pulse on the beat, blink, wobble, wiggle, side to side, shake (fades out), squash and stretch, bouncing ball. Adjust **Strength** and **Repeat every** (in beats or seconds). Counted in beats, it stays on the beat when the tempo changes.

You can combine them: for example the entrance "Slide from the left" with the repeating "Pulse on the beat" on the same widget. Scaling and rotation happen around the widget's **anchor point**. The Studio frame and the exported video are identical.

## Per-note animation

The Piano roll also has **Note animation** under **Settings**: each note goes through four phases (arriving, hit, sounding, just ended) in the style you pick: pop in, fade and scale, drop and bounce, rise up, morph (dot to bar), shatter into flying pieces when it ends, pulse on hit, ripple on hit (a ring spreading from the start of the note). Choose **None** and notes just scroll as before. Choose **Custom** to get the **Build your own note animation** box: a looping preview of one note and four rows, **Arriving**, **Hit**, **Sounding (per beat)** and **Just ended**. Each row has **Length (ms)** and **Easing** (the sounding row has neither) plus eight fields: **Scale across**, **Scale up/down**, **Shift across**, **Shift up/down** (in note heights), **Opacity**, **Rotate (deg)**, **Ripple (0–1)** (a ring spreading from the start of the note in the arriving and hit rows, from its end in the just-ended row; needs a **Length** above 0; the sounding row has no such field) and **Glow (0–1)** (adds glow to the note; you only see it when the note style's glow and glow radius are above 0). In **Easing**, choose **Own curve** to get a Bézier graph: drag the two handles or type x1, y1, x2, y2. The **Note Motion Starter** style in the [Library](12-library.md) tab is a ready starting point. Each field is the state at the start or end of the phase compared with a normal note (scale 1, shift 0, opacity 1, rotate 0): **Arriving** starts from those values and settles to normal exactly when the note starts; **Hit** starts from them when the note touches the line and settles to normal; **Sounding** swings around normal once per beat; **Just ended** goes from normal to those values after the note ends. **Reset** restores the starting set. **Share as preset…** in this box downloads a `.dawviz-preset.zip` pack with just this animation (see [Settings](04-settings.md)); opening such a pack with the **Add preset from file** button switches the Piano roll to **Custom** with the pack's data. Switching to another style keeps your custom data so you can pick it again. To make notes fall from above, set the Piano roll's **Note flow angle** (see [Editor](03-editor.md#note-look)).

## Animate properties

To make a property **change over time or with the music** instead of staying still, use the keyframe level of the **Timeline & keyframes** panel at the bottom of the Studio tab (Ctrl+J opens it): double-click the widget's bar in the Timeline, or press **Keyframes** at the top of the right-hand panel. Any number or colour can be animated. The **Transform** group has **Position** (X and Y on one row, one keyframe for both), **Scale** (percent, 100 is full size; grows or shrinks the whole widget around its anchor), **Rotation** and **Opacity**. The remaining properties (every number or colour field in the widget's **Settings**) are collected into collapsible groups: a widget whose **Settings** has groups (for example Sheet music: **Score**, **Colour**, **Zoom on play**, **Glow**, **Aura**…) uses those same groups; other widgets are grouped by kind: **Playhead**, **Keyboard**, **Grid**, **Notes**, **Glow**, **Colour**, **Frame**, **Timing**, **Text animator**, **Text**, **General**. Older presets that animate Width/Height show those two rows as well.

### Setting keyframes

1. Select the widget on the frame or in the Timeline, then open its keyframes (double-click its bar, or press **Keyframes** on the right). The Timeline shows its properties.
2. Move the playhead to the moment you want: play the song, or click/drag on the Timeline's time ruler.
3. Press the **stopwatch** at the start of the property's row. A keyframe is set at the playhead with the current value.
4. Move the playhead somewhere else and type a new value in that row's value field (or drag on the field). A new keyframe is added at the playhead. The diamond button between the two triangle buttons also adds a keyframe at the playhead (press it again to remove it). To set keyframes on several rows at once, press the diamond of one row and drag down (or up) across the other rows; the rows you pass are highlighted, and releasing the mouse applies it (one undo step). Starting on a row that already has a keyframe at the playhead makes the drag remove instead; the triangles move the playhead to the previous or next keyframe.

**Drag on the frame:** once Position, Rotation (or Width/Height) has its stopwatch on, moving, rotating or resizing the widget on the frame (or typing into X, Y, W, H, Angle on the right) sets a keyframe at the playhead instead of moving the widget for good. A quick way to make motion: move the playhead somewhere, drag the widget; move it again, drag again. The selection box on the frame always follows where the widget is at the playhead, even while **Scale** is changing (dragging the box then still changes the original size correctly).

**On/off and choices:** checkboxes (e.g. Show the time), choice boxes and text have a stopwatch too. Their value doesn't glide; it **switches exactly at each keyframe** (holding until the next one). They can't follow the music and have no curve.

**Piano roll:** besides position, rotation, scale and opacity, the piano roll can animate the seconds across the roll, the playhead's position, width, length, glow, colour and visibility, the note flow angle, the keyboard (pressed key colour, scale highlight strength), the bar grid (opacity, colour), and the shared note style (opacity, corners, height, glow, colour).

**Copy and paste:** select keyframes and press Ctrl+C; move the playhead (or select another widget) and press Ctrl+V. The earliest keyframe lands on the playhead and the others keep their spacing. Properties the target widget doesn't have are skipped.

Press the stopwatch again to stop animating that property (its keyframes are removed). The funnel button at the top corner shows only the properties that are animated (key U).

### Editing keyframes on the Timeline

- **Select:** click a diamond. Hold Shift (or Ctrl/⌘) to add more. Drag on an empty part of the Timeline to select with a box. Ctrl+A selects every keyframe of the widget.
- **Move:** drag a diamond left or right; every selected keyframe moves with it. Keyframes snap to the playhead, to other keyframes and to the song's beats; a teal guide line shows while snapping. Hold Alt while dragging to place them freely. Alt+Left/Right moves them one frame (add Shift: one second).
- **Add:** double-click a property's row at the moment you want.
- **Delete:** select (click, Ctrl+click or drag a box over empty space) then press Delete, or use the **Delete keyframes** button in the Settings column; the number in brackets is how many diamonds are selected.
- **Jump to a keyframe:** drag on the time ruler and the playhead snaps to keyframes (the small marks on the ruler); hold Alt to scrub freely.
- **Look closer:** hold Ctrl and scroll over the Timeline, or use zoom in, zoom out and **Fit the whole song** at the top corner.

A keyframe's shape tells how the value moves on to the next one: a diamond is even, a square is hold then jump, a circle is a soft curve. Selected keyframes are highlighted. A small dot under a keyframe means it is anchored to the music (beat, bar); dragging or nudging it (Alt+arrow too) keeps it anchored to the music; it does not turn into seconds.

### Shaping the curve

When you select keyframes, the **Keyframe** section appears first in the right column:

- **Time** and **Value** (when one keyframe is selected).
- **Curve into this keyframe**: a graph with time across and value up. Drag the two round handles to shape how the value arrives at this keyframe (slow then fast, overshoot and settle…). An even curve has two handles too, on the diagonal at 1/3 and 2/3, the same as in the Timeline's Graph view. A named curve that is not a bezier (bounce, elastic, steps…) shows dashed handles: they sit on the closest bezier, and dragging one turns the curve into a custom bezier. A "hold" curve has no handles. The four fields **x1, y1, x2, y2** below take exact numbers. The first keyframe has nothing before it, so its curve can't be shaped.
- **Curve**: pick a ready-made curve (even, overshoot, bounce, spring…). Each entry shows a small thumbnail of the curve next to its name, as in the **Easing library**.
- **Between keyframes**: smooth to the next, hold then jump, or soft curve.
- **After the last keyframe**: stay, repeat, back and forth, or repeat and keep adding.

The ↺ button next to **Curve**, **Between keyframes** and **After the last keyframe** puts that field back to its default (even, smooth to the next, stay). **Deselect** (or Esc on the Timeline) closes the **Keyframe** section. Selecting a Position diamond shows two fields, **Value X** and **Value Y**.

Select several keyframes and change a field to change all of them; a field where they differ reads **Several values**. Colours blend smoothly, without going muddy in the middle.

### The graph (Graph Editor)

The **List / Graph** switch at the right of the Timeline title bar changes the view. **Graph** draws the curve of the selected row (Position has two lines: x solid, y dashed):

- **Value**: the vertical axis is the value over time. Drag a square to move a keyframe in time and change its value at once; hold Shift while dragging to move in one direction only. Keyframes snap to the playhead, beats, other keyframes, each frame and round numbers; hold Alt to place freely. Select a keyframe to show the round handles of the segments on both sides; drag a handle to shape that segment. An even segment has two handles too (at 1/3 and 2/3 of the segment, on the straight line). A segment with a named curve that is not a bezier (bounce, elastic…) shows hollow dashed handles with a tooltip: they sit on the closest bezier, and dragging one turns the segment into a custom bezier. A "hold" segment has no handles.
- **Speed**: the vertical axis is how fast the value changes (per second). Drag a handle sideways to change the influence, up or down to change the velocity.
- **Acceleration**: how fast the speed itself changes. For looking only; switch back to **Value** or **Speed** to edit.
- **Properties**: tick more rows to draw them on the same graph. Each line has its own stroke (solid, dashed, dotted…) and its name at the right edge. You can select and drag keyframes on any line.
- **Normalise**: stretches each line to fill 0–100% of its own range, so lines with very different numbers can be compared. Dragging still writes the real value.
- **Before edit**: shows the curve as it was before your last change, faint and dashed. While you drag, it always shows.
- **Flatten**: sets the in and out velocity of the selected keyframes to 0 (the value eases in and out). **Align**: makes in and out velocity the same, so the curve passes smoothly through the keyframe.
- Handles of an aligned keyframe move together: drag one and the other follows. Turn on **Break handles**, or hold Ctrl (⌘ on Mac) while dragging, to move one handle on its own.
- **Between keyframes**: sets how all selected keyframes go on to the next one (smooth to the next, hold then jump, soft curve).
- Drag on an empty part of the graph to draw a box and select every keyframe inside it (hold Shift to add to the selection). With two or more keyframes selected, a dashed box appears around them: drag its left or right edge to stretch or squeeze them in time. The other edge stays put; hold Ctrl (⌘) to stretch around the playhead. The edge snaps like a keyframe (Alt for free). Keyframes placed on beats or bars stay on beats or bars.
- **Bake to keyframes**: shows when the selected row follows the music or uses an expression. It turns the row into real keyframes (one sample per frame over the time the layer is visible), keeping only the keyframes needed. If that would be more than 256, the tolerance is raised and a note says by how much.
- **In / Out**: with one keyframe selected, two pairs of boxes on the right take the **velocity** (units per second) and **influence** (%) of the incoming and outgoing segments. A linear segment has 0% influence: set an influence first so the handle moves away from the keyframe and can be dragged.
- **Copy easing / Paste easing**: copy the curve leading into the selected keyframe, then paste it on other keyframes.
- **Easing library**: pick a curve with a thumbnail to apply it to the selected keyframes; **Built-in** lists every curve the **Curve** box has (bounce, elastic, hold…) and applies exactly the one you pick. **Save this curve** adds the selected keyframe's curve to **Saved** (kept on this computer). That button and **Share as preset…** only work when the curve is a cubic-bezier; for bounce, elastic, hold… they are greyed out (hover to see why). **Share as preset…** in the library downloads the selected keyframe's curve as a `.dawviz-preset.zip` pack (with the curve graph as its preview picture while **Include a preview image** is ticked); the recipient opens it with the **Add preset from file** button and the curve lands in **Saved**.

Scroll to move along time, Ctrl+scroll to zoom around the pointer, and **Fit the curves** to see everything again. Delete, Ctrl+A and Esc work as in the list; Left/Right on a keyframe moves it one frame (add Shift: one second), Up/Down changes its value. Colour properties have no graph; use the list.

### Following the music

Click a property's name on the Timeline (not a keyframe), then choose **Follow the music** in the **Keyframe** section on the right. The value follows a source of the song's data: beat, bar, song progress, the number of notes sounding, the loudest note sounding, a note that just hit (jumps, then fades), a track's volume or pan automation, the loudness of the audio, the bass / mids / highs of the audio (20–250 Hz, 250 Hz–2 kHz, 2–16 kHz; for example a light that flashes with the kick), a low / middle / high note that just hit (below C3, C3–B4, C5 and up; only the widget's tracks count). You set where the source runs from and to and the matching values, for example glow from 0 to 1 when a note has just hit. On the Timeline that property shows a **Follows the music** bar instead of keyframes. **Stop animating** puts the property back to a fixed value.

**Quick music link:** next to every number and colour box in **Settings**, and at the end of every property row on the Timeline, there is a music-note button (♪). Click it and pick a ready-made recipe instead of choosing a source and ranges yourself: **Run with the song progress** (for example **Trim end** of a Shape layer becomes a progress ring or bar), **Pulse on the beat** (jumps up at each beat, then settles), **Flash when a note hits**, **Follow the loudness**, **Follow the bass**, **Sway every 2 seconds**; colour boxes also get **Change colour every beat** and **Change colour every bar** (four colours around the colour wheel, starting from the current one). The result is an ordinary animation you can refine on the Timeline; a box that is already animated shows the music-note button on a dark background and the list adds **Stop animating**. Ctrl+Z undoes it.

The value always stays inside the property's valid range: pushing past a limit stops at the limit instead of breaking the picture. Different properties run independently, and the Studio frame is identical to the exported video. Sheet music accepts only position, size, rotation, scale and opacity (changing sheet-music properties means rewriting the score).

### Expressions

In the **Keyframe** section, choose **Expression** and type a formula that computes the value from time and the music, like After Effects expressions. Examples:

- Opacity breathing with the beat: `0.5 + 0.5 * sin(beat.phase * TAU)`
- x drifting and shaking on strong notes: `value + t * 20 + wiggle(6, note.velocity / 20)`
- Colour by pitch: `mix(#4aa8f5, #ff6b9d, smoothstep(48, 72, note.pitch))`
- Show on odd bars only: `bar.index % 2 == 1`
- Fade out over half a second after a note ends: `note.active ? 1 : clamp(1 - note.sinceEnd / 0.5, 0, 1)`
- Follow the "Title" layer, 40 lower: `layer.Title.y + 40`

Data you can read: `t` (seconds), `beat.phase`, `bar.phase`, `beat.index`, `bar.index`, `bar.bpm`, `time.progress`, `notes.count`, `note.velocity`, `note.pitch`, `note.hit`, `note.active`, `note.sinceEnd` (seconds since the latest note ended), `track.volume`, `track.pan`, `audio.level`, `value` (the property's set value), `width`, `height`, `clone.index`, `clone.count`, `echo.index` (copy number, number of copies, echo number; see [Clones and echo](03-editor.md#clones-and-echo-advanced)). Functions: maths (`sin`, `clamp`, `mix`, `smoothstep`, `map`, `linear`…), `ease(x, "easeOutCubic")`, `random()`, `noise(x)`, `wiggle(frequency, amount)`, `oscillate(frequency, amount, "sine")`, colour (`rgb`, `hsl`, `oklch`, `lighten`, `darken`), vec2. Your own variables: `let a = …;` at the start.

**Reading another layer:** `layer.<layer name>.x` (also `y`, `width`, `height`, `rotation`, `opacity`, `scale`) gives the position, size, angle, opacity or scale of another layer *as you see it now*, even while that layer has keyframes. Write the name as one word: accents dropped, spaces and other signs become `_` (a layer named "Title 2" is `layer.Title_2`); a layer with no name uses its id (`layer.piano_roll_1`). Type `layer.` to pick from a list. If no layer has that name, the box shows a warning and the value reads 0. When two layers read each other (or a layer reads itself) the box warns about a **loop**; when playing, the layer's set value is used inside that loop and the expression is turned off like a faulty one.

**Reusing the property's own keyframes:** switching a property that has keyframes to **Expression** keeps them (one undo step) and a line under the box says how many are kept; choose **Keyframes** again to get them back unchanged. `valueAt(seconds)` gives the keyframe value at that time, for example `valueAt(t - 0.5)` runs half a second late and `valueAt(t) + wiggle(4, 10)` keeps the motion and adds a shake; the **After the last keyframe** choice made earlier still applies. `loop("cycle")` (repeat), `loop("pingpong")` (back and forth) and `loop("offset")` (repeat and keep adding) give the keyframe value at the current time, repeating both after the last keyframe and before the first. On a property with no keyframes both give the set value; they read numbers only (not colour or on/off keyframes). **Convert to keyframes** replaces them with new ones; choosing **Follow the music** drops them.

**Typing help:** after a few letters a list of suggestions appears (functions with how to call them and a one-line explanation, data, layers; inside `ease(x, "…")` it suggests curve names). Up/Down arrows choose, **Enter** or **Tab** inserts, **Esc** closes; **Ctrl+Space** opens the list again. With no list open, **Enter** saves, **Shift+Enter** starts a new line and **Esc** drops what you typed. The text is shaded by kind: functions bold, numbers and colours lighter, `// …` comments slanted; the wrong part gets a red wavy underline.

**Convert to keyframes:** under the expression box, choose **Every frame** (sample every video frame; set **Frames per second**) or **By beat** (set **Samples per beat**; keys are stored in beats so they stay on the music if the tempo changes), set **Leave out within (%)**, then press **Convert to keyframes**. The app works out the expression over the whole song, keeps only the keyframes needed so the curve stays within that tolerance, and replaces the expression with them in one step (Ctrl+Z undoes it). Each property holds at most 256 keyframes: if more are needed the tolerance is raised and the message says the new value. Use it to keep editing by hand on the Timeline or to share a preset without expressions. Open a project first, and the expression has to be valid.

A mistake turns the box red and says what is wrong and at which character; the expression is only saved when it is valid (Enter or leaving the box). Randomness is the same on every play, so the Studio frame matches the exported video exactly. If an expression gives an unusable number (for example dividing by 0), the property uses its set value, and the app turns that expression off for this session: a strip appears along the top of the video frame ("Faulty expressions turned off…"), and the Studio frame and the exported video all use the set value. Your project and presets are not changed. Press **Turn back on** to try them all again; editing that expression turns it back on by itself; opening another project clears the list. Choices and text can't use expressions.

### Elements inside a layer

The **Spectrum**, **Piano Roll** and **Text box** layers let you animate each element inside them on its own: each bar of the spectrum (by frequency band, bar 1 is the lowest; works with the Bars, Dots and Waveform styles and the peak caps), each track of the Piano Roll (every note of that track, track 1 is the first track of the project), and each character, word or line of a Text box (after placeholders are filled in; spaces do not count).

To add one: click the name of any property on the Timeline, set **Apply to** to **Elements** in the **Keyframe** section, then choose:

- **Kind** (Text box only): **Character**, **Word** or **Line**.
- **Which**: **All**, **One** (type the **Number**) or **Span** (type **From** and **To**). One animation covers at most 256 elements.
- **Property**: **Color**, **Opacity**, **Move X**, **Move Y**, **Scale (%)** or **Rotation**. Scale and rotation turn around the element's own center.
- **Stagger (s)**: above 0, each element starts that many seconds after the previous one. **Order**: **In order**, **Reverse**, **From center** or **Random** (set **Random seed**; the same seed always gives the same order).

Then press **Keyframes**, **Follow the music** or **Expression** as for any property. The new animation shows on the Timeline in the **Elements** group with a name such as "Bar 3–8 · Color"; click that row to edit its values and **Stagger (s)**. In an expression, `index` is the element's number (counting from 0) and `count` the number of elements of that kind, for example a staircase move: `index * 6`. Element animations share the layer's limit of 24 animations. While a Text box has its **Text animator** on, you can only pick the animator's unit or a larger one (a word animator lets you pick words and lines, not characters).
