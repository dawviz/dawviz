# Studio: layers, timeline and keyframes

[Contents](README.md) · [Tiếng Việt](../03-chinh-sua.md)

This page covers the other half of the **Studio** tab ([first half](02-preview.md): preview, video styles, song and tracks). The Studio tab is where you arrange the blocks on the video frame and change how notes and text look. Each block (a widget) does one job: piano roll, title and artist, note counter, live notes, time and bar, chord, progress bar.

The screen has four parts: the **Video styles** column on the left, the frame in the middle, **Widget properties** on the right (full height), and the **Timeline & keyframes** panel under the frame. The Timeline holds the layer list too: each layer is a row and each stretch of time it appears is a bar, as in the timeline of Premiere Pro or After Effects. Basic opens with the Timeline closed; press Ctrl+J or the button at the start of the **Timeline & keyframes** bar to open it (Advanced opens it for you).

## Resize and collapse panels

- **Resize:** drag the border between two panels (the pointer turns into a two-headed arrow). Double-click the border to go back to the default size. You can also Tab to the border and use the arrow keys (Shift: bigger steps).
- **Collapse:** press the panel button at the top corner of Widget properties, or the button at the start of the **Timeline & keyframes** bar. A collapsed panel leaves a thin strip; click the strip to open it again. Shortcuts: Ctrl+B (Video styles), Ctrl+Alt+B (Widget properties), Ctrl+J (Timeline).
- **Make the Timeline as tall as you like:** drag the border above the Timeline up or down; it goes up until only a small strip of the frame is left.
- **Fold sections:** click a section title (for example **Position and size**) to fold it away when you don't need it, click again to open it. The right column gets much shorter. The app remembers which sections are folded, the Song and Tracks sections included.
- **Shrinking the frame:** the video frame can shrink to about 200 px wide (it used to stop at 280 px), so a vertical 9:16 frame still gets smaller when you widen the Timeline or Widget properties.
- **Find a setting:** type in the **Find a setting…** box at the top of Widget properties to keep only the sections and boxes whose names match, Advanced ones included while in Basic mode; folded sections open when they have a match (see [Contents](README.md)). Esc clears the text.
- **Groups in Settings:** the settings of many widgets are split into named groups (for example **Tempo curve**, **Beat flash**, **Aura**, **Playhead**); click a group name to fold or unfold it, remembered per widget type. A tick box or list to the right of a group name switches the whole group: turn it off (or choose **Off**/**None**) and the boxes in the group hide, keeping their values. A box where 0 already means off (such as **Glow**) has no separate switch; its extra boxes show only when the value is above 0. A box that has no effect with the current choice is hidden altogether (for example **Circle radius** while the Spectrum is a Line); choose again and it returns with its value. A box with keyframes always shows. The keyframe Timeline uses the same groups.
- Panel sizes and states are remembered in this browser. On screens narrower than 1024 points the panels stack: the video frame and transport, then the Timeline, Properties and Video styles; scroll the page for the rest.

## Selecting

- Click a widget on the frame, click its name in the Timeline's layer column, or click its bar in the Timeline. A selected widget has a dashed outline in the accent colour on the frame.
- In the **Timeline** (layer name or layer bar): **Shift-click** selects the whole run of layers, from the layer you last clicked without Shift to this one, in the order of the rows on screen; the run replaces the previous selection. **Ctrl/⌘-click** adds or removes a single layer. **Ctrl/⌘+Shift-click** adds the run to the layers already selected. While the **Scenes** row is merged, the scenes count as coming first, in time order. With the keyboard: Tab to a layer name and press Shift+Enter or Shift+Space (after a mouse click, Space still plays/pauses).
- On the **video frame**: Shift-click (or Ctrl/⌘-click) adds or removes one widget. The frame has no row order, so Shift does not select a run there.
- Press and hold on a layer's name and drag up or down to select the whole run of layers you pass over. Hold Shift when you start the drag to add to the layers already selected.
- Ctrl+A (⌘A on Mac) selects every layer.
- Drag on an empty part of the frame to draw a selection box: every widget it touches is selected. Hold Shift to add to the current selection.
- **Deselect:** press **Deselect** at the top of the right-hand panel (while something is selected), press Esc, click the background around the frame, or click an empty spot in the Timeline. This works even when a widget covers the whole frame, where clicking on the frame cannot clear the selection.

## Add, duplicate, delete

- **Add:** click **Add** at the top left of the Timeline and pick a widget type; each type has a small preview picture (the widget drawn with sample data, appearing a moment after the menu opens; **Notation** shows a few sample bars and takes a little longer the first time, and **Image** shows a picture-frame icon because there is no picture yet). The new widget sits in the middle of the frame, on top of the other layers, and is selected.
- **Add text:** the first item of the **Add** menu is **Text…**. It opens the **Add text** dialog with two groups: **Text boxes** filled in with [placeholders](08-placeholders.md) (empty box, title and artist, note count, time, tempo, key, chord name, section name, countdown to the next section, key with major or minor, key with confidence) and **Text with its own drawing** (time with progress bar, notes playing, chord with note line, lyrics, section name, bar and beat, key with confidence, tempo with curve). Hover a template to see a preview, click once to add it. Esc closes the dialog without adding anything. For a text box from a template, ↺ puts the text back the way it was when added.
- **Convert to text box:** select an old text layer (title and artist, note counter, tempo, key, section name) and click **Convert to text box** in **Arrange**. The layer is replaced by a text box in the same place, with the same size, display range and motion; each line keeps its text style; the text uses general [placeholders](08-placeholders.md) so it shows the same. Hover the button to see what is not kept (for example the flash on tempo changes). Types with their own drawing (progress bar, beat dots, note line, sung/unsung lyrics, tempo curve) have the button turned off with a reason line below it. Ctrl+Z brings the old layer back.
- **Duplicate:** the duplicate button in **Arrange**, or Ctrl+D (⌘D on Mac). The copy is moved down a little so you can see it.
- **Delete:** the bin button, or the Delete key. Locked widgets can't be deleted.

All three can be undone with Ctrl+Z.

## Right-click menu

Right-click a layer to open its menu: on the layer name or bar in the Timeline, or on the widget in the video frame. On a Mac you can also Ctrl-click. With the keyboard: press the Menu key or Shift+F10 while on a layer name, a layer bar, or on the video frame or Timeline with a layer selected.

- Right-clicking a layer that is not selected selects only that layer. Right-clicking a selected layer keeps the whole selection, and the command applies to all of it.
- Items: **Duplicate**, **Delete**, **Split at the playhead**, **Precompose**, **Release precomp**, **Convert to text box**, **Bring to front**, **Bring forward**, **Send backward**, **Send to back**, **Hide in video** / **Show in video**, **Lock** / **Unlock**. Shortcuts are shown next to the items.
- A dimmed item can't be used right now. **Release precomp**, **Convert to text box** and the four ordering items need exactly one layer. A locked layer can't be changed: only **Unlock** is left.
- In the menu: ↑ / ↓ move between items, Enter runs one, Esc closes.
- Right-clicking where there is no layer still shows the browser's own menu.

## Frame ratio

The **9:16 · 1:1 · 16:9** switch sits above the frame, the same one in both modes. Changing the ratio scales every block; then fine-tune their positions here. It is a single Undo step. When the row above the frame is narrow, the switch shrinks to one button showing the current ratio (for example **16:9 ▾**): hover or click it to open the list; clicking again while it is open keeps it open, and picking an item or pressing Esc closes it.

In Advanced, with nothing selected, the **Frame size** part works like the Composition Settings box of After Effects:

- **Size:** a list of ready-made sizes (1920×1080, 1280×720, 3840×2160, 1080×1920, 1080×1080, 1080×1350, 1080×1440, 2560×1080). When the current size matches none of them, the box shows **Custom**.
- **Width** and **Height:** type any value (256–4096 points).
- **Lock ratio** (on by default): changing Width changes Height to keep the current ratio, and the other way round, rounded; at the 256–4096 limit the typed value is clamped so the ratio stays right. Turn the lock off to change each side on its own. This box is only a state of the screen and is not saved in presets.
- **⇄ (Swap landscape / portrait):** swaps Width and Height.
- The reduced ratio, for example 16:9, is shown beside them.

Each action is one Undo step, and every block scales along, as when you change the ratio with the switch.

If an animation expression fails, a "Faulty expressions turned off…" strip appears along the top of the frame and the frame uses the set value, the same as the exported video; press **Turn back on** to try again (see the Analysis widgets page, Expressions).

## Move, resize, rotate

- **Move:** drag the widget. Or use the arrow keys for 1 point, Shift + arrow for 10 points.
- **Resize:** drag the square handles on the corners and edges. Hold Alt to resize evenly around the centre. While resizing, the edge snaps to the edges and middle of the video frame, and to the edges and centres of other widgets.
- **Drag a shared edge:** select two widgets whose edges touch (side by side, or one above the other) and a small handle appears on the shared edge. Drag it and one widget grows while the other shrinks, so their combined size stays the same. The edge also snaps to the video frame's edges and middle; hold Ctrl (⌘ on Mac) to turn snapping off. It only works for widgets that are not rotated or locked. The whole drag is one undo step.
- **Rotate:** drag the round handle above the selection box. The angle steps by 15°; hold Shift to rotate freely. Hold Alt to rotate around the corner opposite the one nearest to where you pressed (that corner stays put). Double-click the round handle to go back to 0°.
- **Guides for rotated widgets:** drag a rotated widget (an angle that is not a multiple of 90°) near another widget with the **same angle** and their edges and centres snap together; the guide runs along the tilted edge. Hold Alt while dragging to turn this off.
- **Exact numbers:** in **Position and size**, X and Y are the top-left corner, W and H the width and height. Units are points on the design frame (on a frame 1,080 points wide, 540 is the middle), whatever your screen size or video resolution.

With several widgets selected, you move and rotate them as a group; **Rotate group by** turns the group around its own centre.

If a widget ends up completely outside the frame, the app shows **Outside the frame** because it won't be in the video. Click **Bring into frame** to pull it back.

## Align

The **Align** section has six buttons: align left, centre or right edges, and top, middle or bottom edges.

- One widget selected: it lines up with the video frame, for example to sit exactly in the middle.
- Several widgets selected: they line up with each other, for example all on the same left edge.
- Three or more widgets: two more buttons **space them evenly**, left to right or top to bottom. The two outer widgets stay put.

Rotated widgets line up by the box around them. Locked widgets stay put.

## Particles

The **Particles** widget throws out small particles whenever a note starts. Particles depend only on the moment you are looking at, so jumping anywhere shows exactly what continuous playback would, and exported video matches.

- **Particles per note**, **Lifetime**, **Speed**, **Direction** (0° is up, increasing clockwise), **Spread** (width of the fan), **Gravity** (positive falls, negative rises), **Start size** and **End size**.
- **Colour:** the colour of the track that plays the note, or **One colour**.
- In Advanced: harder notes give more particles, speed variation, **Size variation** (0.15.0; each particle gets its own size, 0 = all the same), **Shape** (circle, square, **Ring** for a hollow circle, or **Bokeh**: a soft see-through disc with a bright rim, like out-of-focus lights; or **4-point star**: a small sparkle, usable with note particles too; 0.15.0), opacity, fade out, **Fade-in share of life** (0.15.0; with Ambient: how much of the lifetime is spent brightening, default 0.15), **Twinkle** and **Twinkle speed (Hz)** (0.15.0; 0 = steady; higher makes each particle pulse brighter and dimmer, each with its own speed and timing), glow, **Start position** (**At the note**: particles fly out from the exact spot a note touches the Piano Roll's playhead, like sparks; by pitch across the widget's width; centre; spread evenly, or **Ambient** (0.15.0: floating particles that appear continuously, not tied to notes, such as snow, dust or bokeh; set **Particles per second**, and they start anywhere inside the widget's frame, drift by Direction, Spread, Speed and Gravity, fade in and out, and use the one colour). With "At the note", the Particles widget's frame is hidden on the picture (select the layer from the Timeline's layer column), and particles are not clipped to the widget: they fly across the whole video frame; with no Piano Roll there are no particles) and start height, **Random seed** (change it for a different scatter), **Most particles at once** (beyond it the oldest are dropped).
- Choose the tracks for the widget in the **Track** part of **Settings**, like other widgets.

**Example: sparks rising from notes at the playhead.** Add a Particles widget, then set:

| Setting | Value |
|---|---|
| Start position | At the note |
| Particles per note | 8 |
| Lifetime | 1.8 |
| Speed | 200 |
| Direction | 0 (up) |
| Spread | 70 |
| Gravity | −140 (negative keeps them rising) |
| Start size / End size | 8 / 0 (shrink away) |
| Colour | One colour, pick orange (for example `#ff7a1a`) |
| Glow (Advanced) | 0.9 |
| Speed variation (Advanced) | 0.6 |

**Example: floating snow (0.15.0).** Start position: Ambient; Particles per second 30; Lifetime 10; Speed 15; Gravity 4; Start and End size 4; One colour white. For out-of-focus lights, set Shape to Bokeh, Size variation to 0.6 and a larger size.

**Example: a starry sky (0.15.0).** Start position: Ambient; Speed 0; Gravity 0; Lifetime 6–9; Particles per second about 20 (about 150 stars at once); Start and End size 3; Size variation 0.8; Twinkle 0.6; a slightly blue-white colour. Each star stays in place, lights up, dims and goes out, and new stars appear elsewhere. Set Shape to Star for sparkles.

For slow, plentiful embers: raise Particles per note and Lifetime, lower Speed. For fast sparks: raise Speed, lower Lifetime. On a light style such as Paper, pick a dark colour, because the default of "One colour" is white. Ready-made particle sets (fire, smoke, mist, snow…) are planned for a later version, so you will not have to pick the settings yourself.

**Share as preset…** at the top of a Particles widget's **Settings** downloads this set of particle values as a `.dawviz-preset.zip` pack (fill it in as on the Settings page). The recipient opens it with the **Add preset from file** button and gets a new Particles widget.

## Sheet music

The **Sheet music** widget writes your notes as a two-staff score; playing notes light up and grow. How to use it and every setting: [Sheet music](09-sheet-music.md).

## Background image

The **Background image** section is gone from the Properties panel: to put a picture behind everything, add an **Image** widget (**Add** button) and move it to the bottom of the layers list. Older sessions that already have a background image still show it as before.

## Camera (Advanced)

With nothing selected, in **Advanced** mode, the Properties panel has a **Camera** section: a virtual camera that looks at the whole frame (the background and every widget).

- **Zoom** (100–400%), **Pan sideways**, **Pan up or down** and **Tilt** set the camera's pose. With every box at its default the camera switches itself off.
- **Drift from the start to the end (Ken Burns)**: turn it on, then set the pose it ends at. The camera moves slowly from the first pose to the last over **Drift length** (0 = the whole song), then holds. Good for a slowly zooming background picture.
- **Shake on the beat**: every **Shake every** beats (or seconds) the camera jolts and settles. **Shake strength** goes from 0 to 100%.

The Studio frame always draws **without** the camera so the selection box and handles sit on the widgets. The exported video includes it. Each change to a box is one **Undo** step.

## Image

The **Image** widget (from **Add** at the top left of the Timeline) draws one of your pictures on the frame, such as a logo or a character. In **Settings**, press **Choose an image file…** to add a PNG, JPEG, WebP, GIF (first frame) or SVG; added images show in the **Image** box so other widgets can reuse them. **Fit**: **Fit inside** (whole picture visible), **Fill** (crop the overflow) or **Stretch**.

Each file can be up to 20 MB, images up to 8192 px on the long side, and the whole session up to 200 MB. The app recognises the file type from its content, not its name. An SVG with scripts, event handlers or external links is refused. Adding the same file twice keeps one copy.

**Sprite sheet** (Advanced): a picture made of several frames in a grid. Set **Sprite columns**, **Sprite rows**, **Frames used** and **Frames per second**; the widget steps through the frames (row by row) from when it starts showing, and **Loop**s or stops on the last frame. Turn off **Smooth when scaled** for pixel art.

The **Shape** layer (also under **Add**) draws geometry without any file: **Rectangle** (with **Corner radius**), **Ellipse**, **Polygon**, **Star** (**Sides / points**, **Inner radius**), **Line** and **Free path** (paths drawn with the Pen or Brush, see below). The **Fill and outline** section has **Fill colour**, **Outline colour**, **Outline width** and, in Advanced, **Line ends** and **Corners**. The **Trim path** section draws only part of the outline: **Trim start** and **Trim end** from 0 to 1 along the path, **Trim offset** turns the drawn part around a closed shape. For example an outline-only Ellipse with **Trim end** set to **Follow the music** with **song progress** is a progress ring; a Line done the same way is a progress bar. Keyframe **Trim end** from 0 to 1 and the outline draws itself. **Polygon**, **Star** and closed **Free path** have their own **Corner radius** box: corners become round arcs, and **Trim** follows the rounded path. A dashed outline (set in the preset) also gets a **Dash offset** box: keyframe it or set it to **Follow the music** and the dashes run along the path. The **Glow** section makes the shape shine (the shape shrinks a little so the outline and glow are not cut at the widget's edge). The **Repeat** section copies the shape into a **Grid**, **Around the centre** (patterns) or a **Repeater**: each copy takes the previous one and adds **Offset per copy · X/Y**, **Rotation per copy** and **Scale per copy (%)** around the shape's centre, so rotation plus offset makes a spiral and a scale under 100 makes nested shapes. **Copies** goes up to 64, **Original size** shrinks the original so the copies fit in the layer box (anything outside the box is cut), **Last copy opacity** (and **First copy opacity** in Advanced) fades the copies. Keyframe **Rotation per copy** to make the spiral move. Every number and colour of a Shape can **Follow the music**, for example glow following **Bass of the audio** or **Low note hit**; pair it with **Blend mode: Add** so light adds up on a dark background.

### Pen and Brush

The toolbar above the frame (next to the aspect switch) has **Select** (V), **Pen** (P), **Brush** (B), **Rectangle** (M) and **Ellipse** (L). While a drawing tool is active, the bar also shows **Stroke colour**, **Fill colour** (opacity 0 means no fill) and **Stroke width** for the next shape; after drawing, change colour, width and everything else in the right column like any Shape layer.

- **Brush:** drag to draw freely. When you let go, the stroke is tidied and smoothed. Draw a loop back near the start and the path closes itself.
- **Pen:** click to place points; click and drag to curve (pull out a handle). Click the first point again to close the path. Enter, Esc or a double-click ends an open path; Backspace removes the last point.
- **Rectangle**, **Ellipse:** drag to draw (hold Shift for a square or circle). Afterwards the tool goes back to **Select**.
- With a **Free path** layer selected, new strokes are added to that layer and its frame grows to fit. Click **New layer** on the toolbar to put the next stroke on its own layer (for example left eye, right eye), then group them with Ctrl+G if you like. A layer that is rotated, has a parent, has motion, or has animated position, size or scale always gets new strokes on a new layer.
- **Edit points:** double-click a Free path layer. Drag a square point to move it (its handles follow), drag a round handle to bend (hold Alt to move only that handle), Delete removes the selected point, Esc or a click outside leaves.

Each stroke, each shape and each point drag is one undo step (Ctrl+Z).

## Spectrum

The **Spectrum** widget draws bars that jump with the sound. You need to load audio in the **Song** section (after loading, the app takes a few seconds to analyse it; until then, and when there is no audio, the bars rest at their lowest height so you can still see where the widget is). The spectrum follows the project's **Audio offset**.

Its settings are split into the groups **Style**, **Geometry**, **Bars**, **Peaks**, **Colour** and **Response**, and only the boxes that do something for the current style show: the **Meter** (peak/RMS) always lies along a line, so it has no **Shape**, **Circle radius** or **Start angle**; **Reverse frequencies**, **Frequency scale**, the frequency range and **Attack**/**Release** are only there for Bars, Area, Line and Dots; **Gradient** (by frequency) only for Bars, Dots and the meter; **Mirror** on the Circle only for Bars.

**Style** picks how it is drawn: **Bars** (default), **Area** (filled under the spectrum line), **Line**, **Dots**, **Oscilloscope** (the instant waveform over a **Time window** of a few dozen milliseconds), **Waveform** (the whole song, the played part in **Played / hold colour**, with a playhead) and **Meter** (peak/RMS: two level bars and a peak-hold mark of about 1.5 seconds). For Bars and Dots, turn on **Falling peak caps** (the tick box in the **Peaks** group title) so each bar has a cap at its recent highest level that then falls. When it is on, **Cap shape** picks **Line** (a thin line across the bar, the default) or **Dot** (a round dot floating above the bar, like a classic spectrum analyser). In Advanced: **Cap fall speed**; **Cap hold (seconds)** keeps the cap still for a moment before it falls; **Fall acceleration** makes it fall faster and faster (0 falls at a steady speed); **Cap colour** (unticked, the cap uses the bar colour). These boxes are hidden while Falling peak caps is off. In Advanced, **Frequency scale** picks Log, Linear or Mel.

**LED-style bars** (**Bars** style, **Bars** group): set **Blocks per column** (1 to 64; 0 is a solid bar) to turn each bar into a stack of small blocks; **Block gap** sets the space between them. Blocks are laid out over the whole **Bar height**, so the columns line up; the bottom block is always lit. With **Mirror** (except on the Circle), each side of the line uses half the height. In the **Colour** group, **Block colour** picks **Column colour** or **By row** (colour changes from the bottom up: **Colour**, **Middle colour** (unticked, only two colours), **Top colour**). **Falling peak caps** work and sit just above the highest block reached. With blocks there is no **Bar image** and no **Quiet height**.

**Falling bars** (Bars, Area, Line, Dots; **Response** group in Advanced): set **Bar fall speed** above 0 so bars rise with **Attack** and then fall steadily, instead of using **Release**; **Bar fall acceleration** makes them fall faster and faster.

**Source** (Bars, Area, Line, Dots): **Audio** (default) or **Notes**. With **Notes** you do not need to load audio: **One column per** picks **Track** or **Key** (from the lowest to the highest key that has notes), and each column's height follows the velocity of the sounding note, rising over the **Attack** time and falling over **Release** after the note ends. To use only some tracks, pick them under **Tracks** (Advanced). **Bars**, **Frequency scale**, the frequency range and **Floor/Ceiling** are then hidden.

There are four shapes, chosen with **Shape** in the **Settings** section:

- **Line:** the bars sit along a line, low frequencies at its start. **Angle** turns the line to any angle from -360° to 360° (0° is horizontal, increasing clockwise; 90° is upright with low frequencies on top). **Line length** and **Bar height** are the size of the shape; the whole shape always sits in the middle of the widget's frame.
- **Circle:** the bars radiate from the centre of the frame. **Circle radius** is the radius of the inner ring and **Bar height** is the longest a bar can be. **Start angle** (Advanced) turns the first bar's position, measured from the top, clockwise.
- **Spiral:** the bars sit on a spiral around the centre of the frame, low frequencies inside, high outside, evenly spaced along the spiral. **Circle radius** is where it starts (inside), **Outer radius** where it ends, **Turns** the number of turns (0.25 to 20). **Start angle** (Advanced) turns the whole spiral.
- **Path:** the bars grow along a curve you draw. Draw it with the **Pen** on the frame (it becomes a Shape layer), select the Spectrum widget again and choose that layer in **Baseline from layer** (just below Settings): the Spectrum copies the curve and puts its frame on the Shape layer's frame, so the bars sit exactly where you drew; you can then hide or delete the Shape layer. Once copied, editing the Shape layer does not change the Spectrum; choose it again to update. Until you pick a curve the Spectrum uses a sample curve. Bars grow to the left of the drawing direction (drawn left to right, they grow upwards).

The **Peak/RMS meter** style always lies along a straight line. The other styles work with all four shapes; on the Spiral and the Path, **Mirror** makes bars grow on both sides of the curve.

With the **Bars** and **Whole-song waveform** styles, **Bar image** (in the **Bars** group) draws each bar with an image from the session instead of a colour: pick a loaded image or press the button to load a new one. **Image fit**: **Stretch** (the whole image stretches to the bar height) or **Repeat** (the image keeps its proportions at the bar width and is stacked from the foot of the bar up). With an image, **Roundness** is hidden; on the whole-song waveform the unplayed part is drawn at half opacity. If the image is missing from the session, bars are drawn in colour as usual.

For every shape: **Bars** (8 to 256) and **Colour**. In Advanced there is also:

- **Mirror:** on the line, bars grow on both sides of it; on the circle, the left and right halves are mirror images.
- **Reverse frequencies**, **Gradient** by frequency (from **Colour** to **High-frequency colour**), bar width, roundness, **Quiet height**.
- **Lowest/Highest frequency** (log scale): only show part of the range.
- **Attack** and **Release** (milliseconds): bars rise fast and fall slowly to look smooth. Set 0 for instant jumps.
- **Floor** and **Ceiling** (dB): sounds quieter than the floor give the lowest bar, louder than the ceiling the tallest. For quiet music raise the floor or lower the ceiling so the bars move more.
- **Opacity** and **Glow**.

To get a shape at some other angle you can also drag the rotate handle of the whole widget; **Angle** here turns the line without turning the frame.

## Hand-drawn

**Piano Roll**, **Shape**, **Spectrum** (the **Line** and **Oscilloscope** styles) and **Panel frame** have a **Hand-drawn** group in **Settings**, like [Sheet music](09-sheet-music.md):

- **Hand-drawn wobble**: note boxes, shape outlines, the spectrum line and the panel frame wave slightly as if drawn by hand; 0 turns it off. Fill and outline wobble together.
- In Advanced mode: **Wobble changes per second (0 = still)** (8 to 12 makes the drawing feel alive) and **Wobble seed** (change it for a different wobble).

With the same seed the preview and the exported video look exactly the same.

## Vectorscope (0.15.0)

The **Vectorscope** widget draws the **left/right stereo picture** of the sound: each sample is one point, so mono music shows as an upright line, sound only in the left ear leans to the left, only in the right ear leans to the right, and the wider the sound the more the picture spreads sideways. You need to load stereo audio in the **Song** section (a mono file gives the upright line). With no audio the widget draws nothing except the **Square frame** and **Crosshair** if you turn them on. The picture follows the project's **Audio offset** and always sits in a square in the middle of the widget.

Its settings are split into the groups **Style**, **Colour** and **Frame**:

- **Style:** **Line** joins the samples with a solid stroke, **Dots** only dots each sample. **Trail length (ms)** (10 to 500, default 60) is how much of the sound just played is drawn; the older part fades. **Gain** (0.5 to 8, default 2) enlarges the picture; at 1 a full-scale mono sound reaches the edge of the frame.
- **Colour** (more in Advanced): **Colour**, **Line width** (for Dots, the dot size), **Opacity**, **Glow**.
- **Frame** (Advanced): **Square frame** draws a thin border, **Crosshair** draws two faint axes.

Two new placeholders work in any text: `{correlation}` (the left/right correlation over the last 400 ms, from −1 to 1: 1 is mono, 0 is two unrelated channels or silence, −1 is out of phase) and `{width}` (the stereo width from 0 to 1: 0 is mono, 0.5 is one channel only, 1 is out of phase), both with two decimals; see [Placeholders](08-placeholders.md).

## Key hall

The **Key hall** widget draws one column per piano key. A column rises when its note sounds, higher for a stronger note, and sinks after the note ends. Smaller, fainter copies recede towards one point behind it, giving a sense of depth. It only needs the project's notes, not audio. When two notes share a key, the stronger one sets the height and colour.

- **Pitch range:** **Fit notes** uses the range of notes in the song, **Custom** lets you set the **Lowest note (MIDI)** and **Highest note (MIDI)**.
- **Bars:** **Bar width**, **Mirror up and down** (columns grow both ways from the middle line), **Outlines only**. In Advanced: **Quiet height** (0 draws nothing for a silent key).
- **Colour:** **Colour by** **Track**, **Pitch**, **Velocity** or **One colour**. With Pitch and Velocity the colour runs from **Colour** to **Second colour**. **Top cap colour** is the small bar on top of each column (untick it to turn it off). In Advanced: **Opacity**, **Glow** (front copy only).
- **Depth:** **Copies in depth** (1 is flat, up to 24), **Size of each next copy**, **Vanishing point, across** and **Vanishing point, down** (0 is the left or top edge, 1 the right or bottom edge), **Fade with distance**.
- **Response** (Advanced): **Attack** and **Release** set how fast columns rise and fall.

To use only some tracks, turn on Advanced and pick them under Tracks.

## Curve

The **Curve** widget draws one geometric curve and always scales it to fit the widget's box.

- **Curve:** **Equation** offers **Rose**, **Lissajous**, **Harmonograph**, **Hypotrochoid**, **Epitrochoid**, **Spiral**, **Butterfly** and **Torus knot**. The fields below are named after the equation (for example **Petals**, **Frequency across**, **Pen distance**); fields the equation does not use are hidden. In Advanced: **Points** (more points give a smoother line).
- **Shape from** (Rose, Lissajous and Harmonograph only): **Settings** follows the number fields; **Chord** changes the shape with the sounding chord. A rose gets one petal per different note name; Lissajous and Harmonograph take their two frequencies from the intervals of the first two notes above the bass. **Morph time (ms)** sets how fast the curve turns into the new shape. During silence the last shape stays; before the first note the curve follows the number fields. To use only some tracks, turn on Advanced and pick them under Tracks.
- **Response:** **Rotation (°/s)**, **Breathing** and **Breathe with** **Beat** (swells at the start of each beat) or **Loudness** (needs audio).
- **Fill and outline:** fill colour, outline colour and width, **Dash length** and **Dash gap** (both 0 is a solid line), **Dash speed** to make the dashes travel along the line.
- **Trim path** and **Glow:** same as the Shape layer. Animate the trim to make the curve draw itself.

## Key

When no widget is selected, the **Key** section lets you pick the song's key note (C to B). With a key set, `{bass}` shows the **scale degree** of the bass note (1, ♭2, 2, … 7); without one it shows note names.

## Motion

Select a widget and open **Motion** to give it an entrance, an exit and a repeating move on the beat. It works for every kind of widget. Details in [Analysis widgets](10-analysis-widgets.md#motion-for-every-widget).

## Effects

Select a widget and open **Effects** to adjust the whole layer at once: **Blur**, **Brightness**, **Contrast**, **Saturation**, **Hue shift**, **Dark corners** (a black shade from the edges inward, inside the widget's frame) **Flash on the beat** (brightness jumps at the start of each beat and fades; set **Flash strength** and **Flash every**) and **Reflection** (0.15.0: a vertically flipped copy of the whole layer under the widget's bottom edge, fading out; set **Opacity**, **Length** as a share of the widget's height and **Gap** below the edge, negative to overlap the widget). For a rotated layer the reflection still flips along the screen's vertical, about the bottom of the layer's bounding box. With every box at its default the widget has no effect. It works for every kind of widget; each change to a box is one **Undo** step.

A browser that cannot draw blur and colour filters (Safari) skips them and the section says so; dark corners, flash and reflection still work. To change brightness or blur over time or with the music, ask an AI agent or edit the preset to animate `effects.brightness`, `effects.blur`… (see [AI agent](11-ai-agent.md)).

## Clones and echo (Advanced)

In **Advanced** mode, the **Clones and echo** section (after **Effects**) draws more copies of the whole layer.

- **Clone the layer:** turn on for several copies. **Layout**: **Grid** (set **Columns**, **Rows**, **Gap across**, **Gap down** between copies), **Ring** (**Copies** spread evenly on a circle of **Radius** around the layer's anchor, starting at **Start angle**, 0° is the top; **Turn copies with the ring** turns each copy to face its place), **Row** (each copy moves by **Move X**, **Move Y**, turns by **Turn each** and resizes by **Size each** from the one before, so it can make a spiral). At most 64 copies.
- **Delay each:** each copy runs that many seconds behind the one before (keyframes, motion and music links all shift). **Delay order**: **In order**, **Reverse**, **From middle** outwards, **Random** (change **Random seed** for another order; it plays the same every time).
- **Last copy opacity**, **Last copy size:** copies change step by step from the first to the last. Untick **Draw the first copy** to hide the copy that sits where the layer is.
- **Echo trail:** draws extra copies of the layer from a few moments earlier, fading out, like a comet's tail. **Echoes** (at most 16), **Echo spacing** (seconds between two echoes), **Echo fade** (each echo keeps that share of the previous one's opacity), **Draw echoes on top** (by default echoes sit behind the layer). It works together with clones: each copy gets its own trail.

Copies use the layer's **Blend mode**, **Effects** and **Matte**. Pick a precomp layer to clone the whole precomp. A layer used as a matte and particles that start at notes cannot be cloned (the section says so). Each frame draws at most 256 extra times for all layers together; beyond that the extra copies are not drawn and the section says so. Number boxes have the music-note button (follow the music quickly) as in **Settings**; their animation sits in the **Clones and echo** group of the Timeline. In expressions, `clone.index` is the copy's number (0 for the first), `clone.count` the number of copies, and `echo.index` the echo's number. Each change to a box is one **Undo** step.

## Timeline & keyframes

The **Timeline & keyframes** panel under the frame has two levels. Its title bar shows where you are, for example **Main timeline › Intro › Keyframes · Chord**; click an item there to go back up.

### Level 1: the layer timeline

The layer column is on the left, the time ruler and the bars on the right. Each bar is a stretch of time when that layer is in the video. A layer shown for the whole song has one bar from start to end.

- **Two-line ruler:** the top line is the musical position (bar number; zoomed in it also shows the beat, like `12.3`, following the song's tempo), the bottom line is time.
- **Phase and Music stay on top:** the Phase row and the Music (barcode) row stick under the ruler while you scroll the layer list. With Music expanded only its summary row sticks; the track rows scroll with the layers.
- **Entering a precomp zooms to it:** when you open a precomp, the Timeline zooms and scrolls to where the COMP layer shows, with some margin on both sides. Leaving (Esc or the breadcrumb) restores your previous zoom and scroll.
- **› on the bar:** a COMP layer's bar has a › button at its right end that opens the precomp (like double-clicking the bar or the › in the layer column).

- **Move a bar:** drag the middle of it. Every selected layer moves together. The layer's keyframes move with the bar, so its animation still starts when the layer appears.
- **Trim:** drag the start or end edge of a bar. Keyframes stay where they are. Drag the end to the end of the song to show the layer until the end. With several layers selected, the same edge of every selected layer moves by the same amount.
- **Fade in / fade out:** drag the small squares at the top corners of a bar (they show on hover or when the layer is selected).
- **Bar names stay in view:** when you scroll or zoom the Timeline and a bar's start is off screen, the layer's name stays at the left edge of the view until the bar ends.
- **Snapping:** while you drag, bars stick to the playhead, the edges of other bars, phases, chord changes (while the Music lanes are open) and the beats of the song. When you trim, a bar also sticks to the **length** of other bars: the label "= Progress (0:12)" means both layers are the same length at that point. Hold Alt to turn it off.
- **Music lanes:** when closed, the **Music** lane draws the notes of the whole song as thin bars (shown tracks only), so you can see where the music is busy or sparse. Press **Music** under the Phases lane to show a chord lane and one note lane per track, to line bars up with the music. Each track row works like the track list in the Tracks section of the Properties panel, and changes here show up there too:
  - **Reorder:** drag the six-dot handle up or down, or click the handle and press Alt+Up / Alt+Down.
  - **Change the color:** click the color dot to open the color picker. The track's notes in the lane change color too.
  - **Hide / solo:** click the eye to hide the track, click **S** to show only soloed tracks. A hidden track keeps its row (empty lane, name crossed out) so you can turn it back on.
  - **Lock:** the lock at the end of the row (see **Lock a track** below).
  - **Drag across tracks:** press and drag down the eye, **S** or lock column to change several tracks at once. The whole drag is one undo step.
  - **All tracks row** (right under the **Music** title): the eye shows everything first, then hides everything; **S** clears every solo (dimmed when nothing is soloed); the lock locks or unlocks every track. Locked tracks stay as they are.
  - **Undo:** each change is one undo step (Ctrl+Z).
- **Rows slide when reordered:** when you reorder layers or tracks, the rows slide to their new place instead of jumping. If your system is set to reduce motion, rows switch places at once.
- **Scenes row:** when there are two or more precomp layers (scenes) that each cover under 90% of the song and follow one another in time, the timeline puts them on ONE row named **Scenes** (with the count) right under the Music row. The bars on it select, move, trim, open on double-click and open with › exactly as on their own rows; their separate rows are hidden. Two scenes that overlap briefly at a transition (less than half of the shorter one) still go on this row, one on the top half and one on the bottom half. Click the word **Scenes** to select every scene. Click **Separate rows** to give each scene its own row again, **Merge rows** to put them back. The merged row lays scenes out in time; separated, each scene goes back to its place in the layer stack (a layer higher up draws over the ones below; drag a row up or down to change that), with its number in time order before the name and a thin mark on the left edge so you can find it. The Up / Down keys still step through each scene in layer order. Drag a style tile from the Video styles column onto a scene's bar (on the Scenes row or on the precomp layer's own row) to apply that style to that scene; the bar under the pointer gets a dashed outline. Dropping on an empty spot of the Timeline (not on a precomp bar) opens the **Place in a section** dialog, which asks for a phase and a time range and then adds a new scene with that style (see [the Studio page](02-preview.md)). A scene that overlaps another for longer, sits inside another, or covers almost the whole song, stays on its own row.
- **Split every…:** the small arrow button next to the scissors. Select layers, then pick **1 beat**, **2 beats**, **1 bar**, **2 bars** or **4 bars**: each selected layer is cut at every music grid line inside its bars (like Ctrl+K at each line). Precomp layers keep using the same precomp, the copies keep their preset links like Ctrl+K and are selected afterwards; the whole command is one undo step.
- **Scenes from phases:** the scissors button next to the "phases from markers" button in the Phase row. Every precomp layer is cut at each phase start inside it, so each phase begins a new scene. Available once there are phases and precomp layers; one undo step.
- **Split a layer at the playhead:** put the playhead over the bar, select the layer and press Ctrl+K (or the scissors button at the top left). The layer becomes two layers that meet there: the original keeps the part before, the copy (just above it) keeps the part after. Each has its own keyframes and is edited on its own.
- **Move a bar to the playhead:** `[` moves the bar so it starts at the playhead, `]` so it ends there. Alt+`[` and Alt+`]` trim the start or end at the playhead.
- **Nudge:** Alt+← / Alt+→ moves by 1/30 second; add Shift for 1 second.
- **Zoom:** Ctrl+scroll (or the magnifier buttons) zooms horizontally; Alt+scroll (or the two buttons with lines) makes rows taller or shorter. When zoomed in, scrolling over the lanes moves left/right in time and Shift+scroll moves up/down; over the layer name column, scrolling still moves up/down. The horizontal scroll bar sits under the lanes and starts at the line next to the name column. The keyframe panel works the same way.
- **Drag the ruler** to scrub. The playhead sticks to bar edges and phases; hold Alt to turn it off.
- **See a layer's keyframes:** double-click its bar, press the ◆ button on its row, select it and press Enter, or press **Keyframes** at the top of the right-hand panel. Press Esc to go back to the layer timeline.

**Keyframes of many layers right on the layer timeline** (as in After Effects, without opening each layer):

- **Show property rows:** press the arrow next to a layer's name to show its animated properties just below it. Several layers can be open at once. U opens or closes the selected layers (with none selected: every animated layer). When a layer row is closed, the small diamonds at the bottom of its bar show every time that has a keyframe.
- **Select keyframes:** click a diamond; Shift- or Ctrl-click to add more, on other layers too. Drag on an empty part of the lanes to box-select across layers. Click a row's name to select all its keyframes.
- **Move:** drag a selected diamond and every selected keyframe on every layer moves together. Keyframes stick to the playhead, beats, phases, bar edges and other keyframes; hold Alt to turn this off. Alt+← / Alt+→ moves by 1/30 second (add Shift: 1 second). Keyframes set on the beat grid (bar, beat) stay on the beat grid after moving.
- **Delete, copy, paste:** Delete removes the selected keyframes. Ctrl+C copies, Ctrl+V pastes at the playhead: a copy from several layers goes back to those layers; a copy from one layer goes into the selected layers.
- **Music and expressions:** a row that follows the music shows a solid bar with its source (for example "♪ beat.phase"); an expression row shows "ƒx". Double-click that bar to edit it in the **Keyframe** section on the right.
- **♪ Quick music link:** the ♪ button at the end of each row (and on each row of the keyframe level) quickly makes that property follow the music.
- **Open the details:** double-click a diamond to open that layer's keyframe level with that keyframe selected.
- Each drag, delete or paste is one undo step. Keyframes of a locked layer cannot be changed.

The **All layers** row at the bottom of the layer column hides/shows or locks/unlocks every layer at once.

### Level 2: keyframes

This level shows the selected layer's properties over time: the property list on the left, the time ruler and diamond-shaped keyframes on the right. The **Transform** group has Position, Scale, Rotation and Opacity. The widget's other properties are collected into collapsible groups as in After Effects (**Playhead**, **Keyboard**, **Grid**, **Notes**, **Glow**, **Colour**, **Frame**, **Timing**, **Text animator**, **Text**, **General**, **Clones and echo**; a widget shows only the groups it has). Groups start closed and open by themselves when a property inside is animated; click a group name to fold or unfold it. Press the stopwatch on a property to start animating it; once it is on, dragging the widget on the frame sets a keyframe at the playhead. Drag keyframes to change their time, and select a keyframe to shape its curve in the **Keyframe** section on the right. The **List / Graph** switch at the right of the panel's title bar switches to **Graph**, where you see and shape the value and speed curves of the selected row. Details in [Analysis widgets](10-analysis-widgets.md#animate-properties).

Keyframes set in seconds move with the bar when you move it. Keyframes set on the beat grid (bar, beat) belong to the music and stay put.

### Precomps

A precomp groups several layers into one layer, like a precomp in After Effects. Use it when a whole group should appear, move, fade or animate together, for example the whole intro.

- **Make one:** select the layers and press Ctrl+G (or the two-frames button at the top left of the Timeline, or **Precompose** in the right-hand panel, with one or several layers selected). They go into a new precomp, in exactly the same place on the frame and in time. The precomp's bar spans from the earliest to the latest bar of the group.
- **Open it:** double-click the precomp's bar, press the › button on its row, or press **Open precomp** in the right-hand panel. The frame shows only what is inside; the time when the precomp is not shown is dimmed in the Timeline. Press Esc (with nothing selected) or click **Main timeline** in the title bar to come back out.
- **Inside a precomp** you work as on the main timeline: add, drag, keyframe, split, and even precompose again. Precomps nest up to 4 levels deep.
- **A precomp layer** has position, rotation, scale, opacity, motion, display ranges and keyframes like any layer, and everything inside follows. It is always the size of the frame: to make it bigger or smaller use **Scale** on the keyframe level.
- **Layers inside a precomp** that have no display range of their own start together with the precomp (second 0 of the precomp) and stay to the end, so enter effects and text effects play when the precomp appears. On the precomp's Timeline, such a layer's bar starts where the precomp starts.
- **Moving the precomp's bar** moves everything inside. Trimming it only trims when it is shown.
- **Rename** a precomp layer like any layer: double-click its name.
- **Duplicating** a precomp layer (Ctrl+D) makes an **independent** copy: the app copies the whole precomp (and any precomps inside it) and names it anew ("Precomp 1" → "Precomp 2"). Changing one does not change the other. A project holds at most 32 precomps; past that the app says so and does not copy.
- **Speed:** the **Speed** (%) field in the right-hand panel when a precomp layer is selected. 200% plays what is inside twice as fast, 50% at half speed. Only the keyframes and show times of the layers inside are stretched; notes, beats and chords still follow the song.
- **Release a precomp:** select the precomp layer and press **Release precomp** in the right-hand panel (or Ctrl+Shift+G). The layers inside come back to the open timeline, in the same place on the frame and at the same times. The precomp layer's own keyframes, motion, scale and fades cannot be carried over; when the precomp layer has any, the app asks first (**Release anyway** to go ahead, **Cancel** or Esc to stop; Ctrl+Z still undoes it) and shows no further notice afterwards. With none, it is released at once without asking.
- With every precomp opened up, there can be at most 512 layers. If an action would go over, the app tells you and does nothing.
- Select a precomp layer here and the **Apply to** block in the Video styles column takes it as the target: clicking a **Video styles** tile applies that style to that precomp only, not the whole video (deselect to apply to the whole video). If the Piano roll is inside a precomp, the per-track colours in the Tracks section change the Piano roll of the precomp shown at the playhead. See [Preview](02-preview.md).

## Colour picker and palettes

Every colour swatch opens the same picker: drag in the colour area and hue bar, or type a code in the input. The input understands `#f80`, `#ff8800`, `#ff880080` (the last two digits are opacity), `rgb(255 136 0)`, `hsl(32 100% 50%)`, `hsv(32 100% 100%)`, `oklch(0.75 0.15 60)`, CSS colour names such as `tomato`, or a number. The **Opacity** bar only appears on swatches that allow transparency; the colour is saved as `#rrggbbaa`, and older presets look the same. The HEX/RGB/HSL/HSV switch changes the display, the copy button copies the code, and the eyedropper picks a colour from the screen (only where the browser supports it, such as Chrome and Edge). **Recent** keeps your last 12 colours. Esc closes the picker.

**Palettes** sit at the top of the **Tracks** section: paste a list of colour codes, a GIMP `.gpl` palette, JSON, CSS variables (`--name: #aabbcc`) or a Coolors link (for example `https://coolors.co/palette/264653-2a9d8f-e9c46a`; only the text is read, nothing is fetched), open an Adobe Swatch Exchange `.ase` file with **Open file…** (CMYK colours are converted to RGB approximately, so they can differ from print), or press **Use current track colors**; edit any colour, name it and **Save palette**. **Apply to tracks in order** gives the colours to the tracks in order (cycling when colours run out) as one undo step (Ctrl+Z).

## Note names

Also with no widget selected, the **Note names** section changes the names of notes and chords in every widget at once (letters, Do Re Mi, German; sharps or flats; C4 or C3). Details in [Analysis widgets](10-analysis-widgets.md#note-names).

## Display range

By default a widget is shown for the whole song. When it appears is shown by its bars on the Timeline, so change it there (the right-hand panel no longer has a section for this):

- **Change when it shows:** drag the middle of a bar to move it, drag its start or end edge to trim. Drag the end to the end of the song to show it until the end.
- **Show it in several parts:** split the bar with Ctrl+K at the playhead and trim each part, or duplicate the layer (Ctrl+D) and move the copy.
- **Fade in / fade out:** drag the small square at the top of the bar's start to the right (fade in), or the one at the top of its end to the left (fade out). A diagonal line on the bar shows how long the fade is. The fade applies to every bar of the layer, up to 30 seconds and never longer than the shortest bar.

The display range only affects the video and playback; on the frame you can still select and drag the widget as usual.

## Phases

Phases are the parts of a song (verse, chorus…). They live on the **Phases** lane at the top of the layer timeline. A phase lasts until the next one; the last phase lasts to the end of the song.

- **Add:** press + at the start of the **Phases** lane to add a phase at the playhead, or double-click an empty spot on the lane. Type a name and press Enter.
- **Move:** drag the phase marker (it sticks to the playhead, beats and bar edges; hold Alt to turn it off), or click the marker and press Alt+← / Alt+→ (add Shift for 1 second).
- **Rename:** double-click the marker.
- **Remove:** click the marker and press Delete.
- **From markers:** if the project has markers, the download button at the start of the **Phases** lane creates phases from them (one phase per marker, same name). If phases already exist, it replaces them all.
- **Lock a track:** in the **Music** lanes each track has a lock. A locked track cannot change its show/hide, solo, color, order or brightness (also in the Tracks panel) until unlocked. Locks last for the session and are not saved in the preset.
- When you drag a layer's bar it sticks to phases, so it is easy to show a layer exactly during the chorus.

The values `{phase}`, `{next_phase}`, `{phase_remaining}`… work in any text (see [Placeholders](08-placeholders.md)).

## Anchor (Advanced)

The anchor is the point a widget turns around. By default it is the centre.

- Drag the small circle in the widget to move the anchor. Moving the anchor doesn't move the widget.
- Or pick one of the nine points in **Anchor**, or type **Anchor X** and **Anchor Y** in percent.
- The ↺ button puts the anchor back in the centre.

In Basic mode widgets always turn around their centre.

## Snapping

While you drag, a widget sticks to the frame edges, the frame centre and other widgets. Coloured guide lines show what it is sticking to. The **Snapping** section on the right has:

- **Smart guides and equal spacing:** line up with other widgets and keep equal gaps between them.
- **Snap to grid:** stick to an 8 or 16 point grid.

To turn snapping off for a moment, hold Alt while moving, or Ctrl (⌘ on Mac) while resizing.

## Layers

The layer column on the left of the Timeline shows which widget sits on top: the top row is drawn on top.

- **Reorder:** drag the six-dot handle (only the handle reorders; dragging elsewhere on the row doesn't), or select a row and press Alt+Up / Alt+Down. **Arrange** on the right has four buttons: bring to front, bring forward, send backward, send to back (shortcuts Ctrl+] and Ctrl+[, add Shift to go all the way).
- **Parent:** the **Parent** box in **Arrange** attaches this widget to another one. When the parent moves, rotates, scales or fades (through keyframes or motion), the child follows exactly that change; the child stays where it is while the parent is at rest. A widget that is already its child can't be chosen. Deleting the parent unparents the child. Note: while the parent is away from its original place, the child's selection box on the canvas doesn't follow it yet.
- **Blend mode:** the **Blend mode** box in **Arrange** chooses how this layer mixes with the layers below, as in Photoshop: **Normal**, **Multiply** (darker), **Screen**, **Add (linear dodge)** (light adds up, good for glow and particles on a dark background), **Overlay**, **Soft light**… Set it on a precomp layer and the layers inside that have no mode of their own follow it. Ctrl+Z undoes it.
- **Matte:** the **Matte** box in **Arrange** picks another layer as a stencil: the selected layer only shows inside the stencil layer, and the stencil layer hides itself from the frame (you can still edit and animate it as usual). **Matte type**: **By shape** (shows where the stencil has something), **By brightness** (bright parts of the stencil show, dark parts hide), and an **inverted** version of each. **Feather** (in frame points) blurs the stencil's edge so the layer fades in softly instead of a sharp cut; a browser that can't blur (such as Safari) draws a hard edge and the section says so. Examples: text that only shows inside a circle; a spectrum that only shows inside a hand-drawn shape; a picture revealed by a Shape whose **Trim** follows song progress. You can only pick a layer at the same level (same place or inside the same precomp), not a precomp layer, and a layer that is a stencil cannot have a stencil of its own. Each frame has at most 8 layers using a matte. Deleting the stencil layer removes the matte from the other layer. Ctrl+Z undoes it.
- **Photoshop image (PSD):** **Add** › **Photoshop image (PSD)…** picks a `.psd` file, then choose how to import it. **Separate layers**: the whole file becomes one precomp layer named after the file, each Photoshop layer becomes an **Image** layer in the right place (the file is fitted to the frame and centred), groups become nested precomps; opacity, show/hide, **Blend mode**, masks (as a **Matte** of type **By brightness** with a "· mask" layer) and clipping (as a **Matte** of type **By shape** with a "· clip" copy of the base layer) are kept. Text layers stay exactly as Photoshop drew them. **One image**: imports only the flattened image of the whole file as one Image layer, with the most faithful colours and the layer effects included. Layer effects (drop shadow, glow…), adjustment layers and a few blend modes cannot be rebuilt: the dialog lists them after importing. Every layer is a normal layer, so you can animate it or use **Quick music** right away. `.psb` files are not accepted yet. Ctrl+Z removes the whole import.
- **Rename:** double-click a layer's name (or select the layer and press F2), type the new name, press Enter. Esc cancels. Leave it empty and press Enter to go back to the name by type (for example Chord 2). A name can have up to 60 characters and cannot match another layer (upper and lower case count as the same). If it matches, the old name is kept and the app tells you why. Layer names are only for finding things; they do not appear in the video and are saved in the preset. A duplicate does not carry over the original's name.
- **Eye:** hide or show the widget in the video (same as **Show in video**).
- **◆:** opens the layer's keyframes. The diamond is filled once the layer has keyframes. A precomp layer has a › button that opens the precomp.
- **Lock:** stops the widget from being changed by accident. A locked layer cannot be dragged, rotated, resized, duplicated, deleted or edited, and the matching boxes in the right-hand panel are greyed out (including **Show in video** and the **Snapping** section when every selected layer is locked). A locked layer can still be selected to see its numbers or to unlock it with **Lock on the frame**.
- **Quick hide or lock:** press and hold an eye (or lock) and drag up or down over other layers; every layer you pass gets the same state as the first one you pressed. A drag that hides/shows is one undo step.

## Settings

Text widgets have a **Settings** section for what is special about them:

- **Title & artist:** type the title and artist. Leave them empty to use the project's.
- **Note counter:** each line (played notes, note count, progress, tempo) is a group; the tick box in the group title turns that line on or off. Advanced: edit the text of each line; the **Format** group has decimal places and line spacing (line spacing shows only with two or more lines on).
- **Live notes:** one note per line or all on one line, most lines, show the track name (the tick box in the **Track name** group title). Advanced: edit the text, how long notes fade after release.
- **Time & bar:** turn each row on or off, number style (grouped digits or clock, bar.beat.tick), progress bars under the numbers. Advanced: labels, digits per group (minutes, seconds, milliseconds; bar, beat, tick), row spacing, bar length, thickness and colours.
- **Chord:** read chords from held notes or when struck, always show the note list, and what to show for an unknown chord ("no chord" text or the notes). Advanced: the text of the note line (shown only when the note line can appear: always show notes on, or show the notes for an unknown chord).
- **Progress bar:** horizontal or vertical, thickness, colour, show the time. Advanced: bar background, corner radius, time text.
- **Text box:** type text over several lines and mix in values such as `{bpm}` or `{title}`; choose which tracks the values read. See [Putting live numbers into text](08-placeholders.md).
  - **Animate the text:** tick it to make the text appear (or disappear) piece by piece by **Letter**, **Word** or **Line**. **Effect**: **Typewriter** (one letter at a time), **Fade in**, **Rise**, **Pop**, or **Custom** (set the starting opacity, x/y offset, scale, rotation and colour yourself; rotation also applies to text with several styles). **Order**: first to last, last to first, from the middle, or random (the same on every play). **Start** is in seconds from when the widget starts showing (start of its visibility range, or the song start); **Duration** is how long each piece takes; **Delay between** is the gap between two pieces. **Count numbers up** runs every number in the text from 0 to its real value (e.g. `{bpm}`).
    - **Scramble:** each piece shows random characters, then settles on the real text (the same on every play). **Random characters** is the set used; **Changes per second** is under Advanced.
    - **Karaoke:** the text starts dimmed (**Unsung opacity**, and **Unsung colour** if ticked) and is lit up piece by piece. **Timing**: **Spread over visible time** (the widget's whole visibility range), **Lyrics** (the first piece lights at the first lyric syllable from the start, the second at the next one…) or **Markers**. Pick **Word** when the text is the song lyrics. **Duration** is how long each piece takes to light up.
    - **None:** the text stays still; use it to only put text on a path or only **Count numbers up**.
    - **Path:** **Straight** (as usual), **Circle** (inside the widget box, starting at the top, clockwise), **Arc** (top half of the box) or **Shape layer** (pick a Shape layer in the scene; the text follows its outline). Left/centre/right alignment puts the text at the start/middle/end of the path; **Start on path** moves it along the path; **Path speed** (Advanced) makes it travel along the path over time. Further lines sit parallel below. Accents stay with their letters.

In **Advanced**, widgets that use tracks (except Notation) also have **Change tracks by section**: press **Add section**, set **From** and **To** (leave empty for the end of the song), then press the names of the tracks used in that section. Outside the sections the widget uses its **Track** setting as usual. If two sections overlap, the one that starts first is used. × removes a section, ↺ removes all of them. A layer with sections also shows a thin strip under its bar in the Layer timeline: drag the edge of a section to change it (two touching sections move together; hold Alt to turn snapping off; arrow keys nudge). A locked layer cannot be dragged, and the strip is hidden while a precomp is open.

Every setting in this section has a ↺ button when it differs from its original value (tick boxes, button groups, colours, text boxes and **Tracks** included), and Alt+click (Option+click on Mac) on the label resets it quickly.

At the end of the section is **Reset whole widget**: it returns every setting of this widget to the defaults of its type (and drops the animation of those settings). Name, position and size, visible range, parent, chosen tracks, layer effects and motion stay. One click does it, with no question; Ctrl+Z undoes the whole reset in one step. The button is dimmed when the widget is already at its defaults or the layer is locked.

When you edit the text of a line, words in curly brackets such as `{played}` or `{bpm}` are replaced with the real numbers, in any text. Click `{bpm}` or `{title}` under the box to insert it, or type `{` to see suggestions, or hover over the text box. The full list and how to choose the number style are on [Putting live numbers into text](08-placeholders.md). Press Enter or click outside the box to apply; Esc cancels.

## Text

Select a widget that has text (title, note counter, live notes, time, chord, progress bar, text box) to see the **Text** section.

Each piece of text uses a **text style** (Title, Subtitle, Counter, Clock…). Whatever you change differs from the style; everything else keeps following it. Next to each change there is a ↺ button that goes back to the style's value.

- **Text:** when a widget has several pieces of text, pick the one to edit here, for example Title or Artist. Some entries are part of a line, such as **Numbers in the lines** of the note counter or **Bass note after /** of the chord: changes there apply only to that part, the rest of the line stays the same. Text you have changed is marked • in the list. A text box with two or more lines also lists **Line 1**, **Line 2**…: pick a line to give it its own text style, size and colour; a line without its own style follows the whole box. The ⋯ menu › **Clear changes** puts the line back to the whole box's look.
- **Text style:** pick the style for this text (see **Shared text styles** below). A • next to the box means this text differs from its style; hover it to see how many properties you changed.
- **Font**, **Size**, **Colour**, **Weight** (Light, Regular, Bold), **Italic**. At the end of the **Font** list, **Load a font file…** lets you use your own font (WOFF2, WOFF, TTF, OTF, up to 20 MB); it travels with the session, the project pack and the exported video. Only use fonts you are allowed to use.
- **Align:** left, centre or right inside the widget box.

In Advanced mode (or after **More options**):

- **Letters:** all caps, all lowercase, Title Case, small caps; letter spacing; width and height of the letters; raise or lower; superscript/subscript; underline, strikethrough; opacity; **Fixed-width digits** (every digit takes the same space, so changing numbers don't push the text next to them; on by default for counters and clocks).
- **Fill:** turn on **Gradient** to fill the text with two colours, in a straight line at an angle or radiating from the centre.
- **Outline:** width, colour, centred on the edge or outside, over or under the fill.
- **Shadow:** colour, opacity, distance, direction, softness. A distance of 0 gives an even glow around the letters.
- **Background:** a coloured box behind the text, with padding and rounded corners, to keep text readable over busy pictures.
- **When the text is too long:** cut with "…", shrink to fit (no smaller than **Smallest size**), or let it run over. Turn on **Wrap onto more lines** to split long text, with a maximum number of lines and line spacing.
### Shared text styles

Text styles belong to the whole project: every widget with text, including widgets inside a precomp, can use the same style. Change a style once and every place that uses it follows. Text styles are saved in the preset.

Click the **⋯** button next to the **Text style** box (in both Basic and Advanced):

- **Save as new style…** stores the current look as a named style you can use for other text.
- **Update "…"** pushes this text's changes into the style it uses. The item says how many places in the project use that style, because they all change. It can't be clicked when nothing differs from the style.
- **Clear changes** puts the text back to the plain style.
- **Rename…** gives the style another name.
- **Delete style** deletes a style you made. Places that use it go back to their own default style. If the style is in use you are asked first. Built-in styles (Title, Subtitle…) can't be deleted.
- **Save to My library** keeps the current look in this browser so you can use it in other projects (up to 64 styles; saving under an existing name replaces it).
- **Remove from My library…** pick a style in the library to drop. Projects that already use it keep their own copy.

Styles in **My library** appear as their own group at the end of the **Text style** box. Picking one copies it into the project and applies it, so a preset you send to someone else still has every style. Every style action (except the library) can be undone with Ctrl+Z.

## Note look

Select the Piano roll widget (or click **Edit note look** when nothing is selected) to change how notes are drawn:

- **Presets:** Neon, Soft bars, Flat, Outline. Pick one and adjust from there. At the end of the section, **Share as preset…** downloads just the current note style as a `.dawviz-preset.zip` pack.
- **Colour:** track colour, one custom colour, by pitch, or by velocity. With **By pitch** or **By velocity**, tick **Own colour range** to pick the two end colours yourself: **Lowest note colour** and **Highest note colour** (across the pitch range shown), or **Softest note colour** and **Loudest note colour**; notes in between get a blend of the two. Untick it to go back to the built-in colouring (by pitch: one colour per note name C, C#, D…; by velocity: the track colour, brighter when played harder).
- **Opacity**, **Note thickness**, **Corner radius**, **Outline width** (Advanced), **Idle opacity** (Advanced: opacity of notes that haven't played yet or have passed), **Note bounce (pt)** and **Bounce time (ms)** (Advanced, 0.15.0: when a note starts, its bar dips down and settles back; 0 is off; the time field only shows when Note bounce is above 0).
- **Pitch range:** **Fit content** follows the lowest and highest notes of the tracks (so a track with few notes is zoomed in); **Custom** (the default, A0–C8, all 88 keys) has two boxes, **Lowest note** and **Highest note**, that show note names. Drag up or down on a box to move one semitone at a time (hold Shift to go faster, Alt to go slower), or click it and type a note name such as `C2`, `C#3`, `Db4` or a MIDI number from 0 to 127. The **88 keys**, **76 keys** (E1–G7), **61 keys** (C2–C7) and **Full range (0–127)** buttons pick the common ranges (the full range runs from C-1 to G9). Notes outside the range are cut off. Preset files store the range as MIDI numbers (`pitchMin`, `pitchMax`).
- **The ↺ buttons of a Piano roll added from the Add menu:** a new Piano roll also has ↺ on **Pitch range**, **Note flow**, **Page length** and **Playhead position**; it restores the default for that widget type.
- **Piano keyboard and playhead (on/off):** the tick boxes are in the titles of the **Keyboard** and **Playhead** groups in the **Settings** section, not repeated in **Look**; turn one off and the group's boxes hide. The keyboard is drawn on the left edge and keys light up as notes reach them. With the keyboard on in Scroll mode, the playhead sits at the keyboard's edge, so **Playhead position** is hidden; turn the keyboard off to adjust the line.
- **Note motion:** **Scroll** (default) notes flow past a fixed playhead; **Page** notes stay still page by page, the playhead sweeps left to right, and at the end of the page it returns to the start and shows the next page of notes (notes that cross a page boundary are cut at the page edge; played notes are solid, upcoming notes are faded by **Idle opacity**). **Visible time** is the time scale in Scroll mode (in Scroll mode, right below it, the **Speed (pt/s)** box and the "Speed ≈ N px/s" line show the scroll speed = widget width divided by the visible seconds, so a wider widget at the same seconds scrolls faster; typing in the Speed box changes **Visible time** to match, with undo like the other box) and the length of one page in Page mode. In Page mode the **Playhead position** field has no effect, so it is hidden.
- **Page length (Page mode):** **Seconds** or **Bars**. With **Bars**, each page holds exactly the number of bars you set (**Bars per page**); pages start on the first beat of a bar and turn exactly when a new bar begins, even when the song changes tempo or time signature (pages then differ in length).
- **Show notes ahead (Page mode):** 0 shows the whole page. Set some seconds (for example 2) and a note only appears when it is that close to the playhead; played notes stay until the end of the page. This gives the "notes appear as you go" look of many videos.
- **Fade in as it nears (Page mode, 0.15.0):** a tick box that only shows when **Show notes ahead** is above 0. When on, an upcoming note blends from the "upcoming" colour to the "playing" colour as the playhead gets closer, instead of appearing in one colour.
- **Note flow angle (°):** 0 makes notes run right to left (default), 90 makes them fall from the top, 180 and 270 the other directions; type any angle from 0 to 360. Notes, playhead, keyboard and grid turn inside the widget frame (unlike **Rotation** of the whole widget). **Flip pitch direction** swaps which side holds the high notes (90° with flip: low notes on the left). **Keep labels upright** stops note names and bar numbers from turning with the lane. At angles that are not a multiple of 90°, the keyboard and the playhead arrows may fall outside the frame.
- **Playhead:** **Playhead style** has **Solid line**, **Dashed**, **Dotted**, **Double line**, **Band**, **Soft band** (fades out on both sides); **Playhead thickness**, **Playhead colour**, **Playhead length** (a share of the lane height, centred), **Playhead glow**, **Arrow heads**, **Rounded ends** and **Draw under the notes** (the line sits behind the notes instead of over them). **When a note hits**: **Flash** (the line leans toward the colour of the note that just hit) or **Swell** (the line gets thicker), stronger with velocity and fading over **Hit fade time (ms)**.
- **Keyboard:** besides on/off there are **Key shape** (**Flat**, **Rounded**), **Pressed keys use note colour** (off uses **Pressed key colour**), **Highlight scale** (**Detected key**, **Major** or **Minor** of the key note; the key note comes from the project's key note when set) with **Scale colour** and **Scale highlight strength**, **Black key length**, **Key press depth (by velocity)** (a pressed key gets shorter and darker at high velocity), and **Note names on keys** (**C keys**, **White keys**, **All keys**, **Pressed**; plus **Show octave number**, **Note name font** (Advanced; **Default** or any available font, including fonts you loaded), **Note name colour**). Names follow the shared note-name setting.
- **Bar grid:** **Bar lines**, **Beat lines**, **Bar numbers**, **Grid colour**, **Grid opacity**. The grid follows the song's metre and tempo, so it stays right when they change.
- **Hiding the playhead** (untick the **Playhead** group): notes still play at the same place; the line just isn't drawn. While the line is hidden, **Playhead position** is hidden too; show the line again to adjust it.

### Glow

- **Glow** and **Glow size:** how strong and how wide the halo around notes is.
- **Glow only while playing:** notes glow only while they sound.
- **Glow behaviour:** **Even** (every note the same) or **Dynamic on hit** (each note glows differently, depending on **Driven by**):
  - **Velocity:** harder-played notes glow more.
  - **Pitch:** higher notes glow more.
  - **Pan:** follows the track's left-right position. **Left → right**: hard left is weakest, hard right strongest. **Away from centre**: centre is weakest, the further to either side the stronger.
  - **Fade:** brightest at the hit, fading out until the note ends.
  - **Automation:** follows an automation lane from the project (choose it in **Lane**). Tracks without that lane glow evenly.
- Advanced: **Weakest glow**, **Strongest glow**, **Invert**, **Fade after note** (how many seconds the glow lasts after the note ends).

Hover over **Driven by** to see how the current choice works.
