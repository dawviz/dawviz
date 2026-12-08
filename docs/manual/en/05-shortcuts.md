# Keyboard shortcuts

[Contents](README.md) · [Tiếng Việt](../05-phim-tat.md)

On Mac, use ⌘ instead of Ctrl.

## General

| Keys | What it does |
|---|---|
| Ctrl+Z | Undo |
| Ctrl+Shift+Z or Ctrl+Y | Redo |

## Playback

| Keys | What it does |
|---|---|
| Space | Play or pause |
| Home | Back to the start |

While you're typing in a field, these keys go to the field.

In the transport's musical position and current time boxes: Enter jumps to what you typed, Esc cancels. If you have not typed anything, Enter or clicking away does not jump.

## Studio tab: frame, layers and timeline

| Keys | What it does |
|---|---|
| Arrow keys | Move the selected widget 1 point |
| Shift + arrow | Move 10 points |
| Esc | Clear the selection; with nothing selected, leave the open precomp |
| Esc (in the **Find a setting…** box) | Clear the search text, keep the selected widget |
| ↑ / ↓ (in the **Add text** dialog) | Move between templates, the preview follows; Enter adds the one in focus |
| Esc (in the **Add text** dialog) | Close without adding anything |
| Delete | Delete the selected widgets |
| Ctrl+D | Duplicate the selected widgets (a precomp layer becomes an independent copy; locked layers are not copied) |
| Ctrl+A (⌘A) | Select all layers |
| F2 | Rename the selected layer |
| Right-click a layer (Mac: also Ctrl-click), Menu key, Shift+F10 | Open the layer menu |
| ↑ / ↓, Enter, Esc (in the layer menu) | Move between items, run, close |
| Alt+click (Option+click on Mac) on a setting's label | Reset that setting to its original value (when it has been changed) |
| Drag on an empty spot | Select with a box (hold Shift or Ctrl/⌘ to add) |
| Shift-click or Ctrl/⌘-click (on the video frame) | Add a widget to the selection (click a selected widget again to remove it) |
| Shift-click (layer name or bar in the Timeline) | Select the run of layers from the last clicked one to this one |
| Ctrl/⌘-click (layer name or bar in the Timeline) | Add or remove one layer |
| Ctrl/⌘+Shift-click (layer name or bar in the Timeline) | Add the run to the selection |
| Shift+Enter, Shift+Space (on a layer name in the Timeline) | Select the run of layers up to this one |
| Ctrl+] / Ctrl+[ | Bring forward / send backward |
| Ctrl+Shift+] / Ctrl+Shift+[ | Bring to front / send to back |
| Alt+Up / Alt+Down (on a layer name in the Timeline) | Reorder layers |
| Ctrl+K | Split the selected layers at the playhead |
| Ctrl+G | Precompose the selected layers |
| Ctrl+Shift+G | Release the selected precomp (its layers come back to the timeline; asks first if the precomp layer's own animation would be lost) |
| Hold Alt while dragging | Move without snapping |
| Hold Ctrl while resizing | Resize without snapping |
| Hold Alt while resizing | Resize around the centre |
| Hold Shift while rotating | Rotate freely (no 15° steps) |
| Hold Alt while rotating | Rotate around the corner opposite the one nearest to where you pressed (one widget) |
| Double-click the rotate handle | Back to 0° |
| V / P / B / M / L | Select / Pen / Brush / Rectangle / Ellipse tool |
| Enter, Esc or double-click (while drawing with the Pen) | End the path; click the first point again to close it |
| Backspace (while drawing with the Pen) | Remove the last point |
| Hold Shift while drawing a Rectangle / Ellipse | Square / circle |
| Double-click a Free path layer | Edit points (Alt while dragging a handle: one side only; Delete removes a point; Esc leaves) |

## Panels (Studio tab)

| Key | Action |
|---|---|
| Ctrl+B | Collapse or open the Video styles column |
| Ctrl+Alt+B | Collapse or open the right column (Widget properties / Inspector) |
| Ctrl+J | Collapse or open the Timeline (Basic opens with the Timeline closed) |
| Arrows (on a panel border) | Resize the panel (Shift: bigger steps) |
| Enter (on a panel border) | Collapse the panel |
| Double-click a panel border | Back to the default size |

## Layer timeline

When the Timeline has focus (click it first):

| Key | Action |
|---|---|
| Drag the middle of a bar | Move the layer in time (every selected layer; keyframes move with it) |
| Drag a bar edge | Trim the start or end (keyframes stay put; other selected layers trim too) |
| Drag the square at a bar's top corner | Fade in (start) / fade out (end) |
| Hold Alt while dragging a bar or the ruler | No snapping |
| Double-click a bar | Open the layer's keyframes; for a precomp, open the precomp |
| Enter | Same as double-click, for the selected layer |
| Ctrl+K | Split the layer at the playhead |
| Ctrl+G | Precompose |
| `[` / `]` | Move the bar so it starts / ends at the playhead |
| Alt+`[` / Alt+`]` | Trim the start / end at the playhead |
| Alt+Left / Alt+Right | Move the selected layers one frame (add Shift: one second); on a phase marker: move the phase |
| Up / Down | Select the layer above / below |
| Alt+Up / Alt+Down (on a track handle in the Music lanes) | Reorder tracks (as in the Tracks section of the Properties panel) |
| Delete (on a phase marker) | Remove the phase |
| U | Show / hide the animated property rows of the selected layers (none selected: every animated layer) |
| Click / Shift-click a diamond | Select a keyframe / add it (on other layers too) |
| Drag on an empty part of the lanes | Box-select keyframes across layers |
| Drag a diamond | Move every selected keyframe on every layer |
| Delete (with keyframes selected) | Delete the selected keyframes |
| Ctrl+C / Ctrl+V | Copy the selected keyframes; paste at the playhead |
| Alt+Left / Alt+Right (with keyframes selected) | Move the selected keyframes one frame (add Shift: one second) |
| Double-click a diamond | Open that layer's keyframes with that keyframe selected |
| Esc | Deselect keyframes |
| Double-click the Phases lane | Add a phase there |
| Ctrl + scroll | Zoom in / out horizontally |
| Scroll over the lanes (when zoomed in) | Move left / right in time; over the name column it still moves up / down |
| Shift + scroll over the lanes | Move up / down |
| Alt + scroll | Taller / shorter rows |

## Timeline & keyframes

| Key | Action |
|---|---|
| Shift-click a keyframe | Add it to the selection |
| Drag on an empty area | Select with a box (hold Shift to add) |
| Ctrl+A | Select every keyframe of the widget |
| Ctrl+C / Ctrl+V | Copy the selected keyframes; paste at the playhead (spacing kept, works on another widget too) |
| Delete | Delete the selected keyframes |
| Esc | Deselect keyframes |
| Alt+Left / Alt+Right | Move the selected keyframes one frame (add Shift: one second) |
| Left / Right (on a keyframe) | Previous / next keyframe in the row |
| Up / Down (on a keyframe) | Row above / below |
| Enter (on a keyframe) | Move the playhead to the keyframe |
| Hold Alt while dragging a keyframe | Place freely, no snapping |
| Hold Alt while dragging on the ruler | Scrub freely, no snapping to keyframes |
| Double-click a row | Add a keyframe there |
| Press a row's ◆ button and drag down/up | Add (or remove) keyframes at the playhead on every row you pass |
| Ctrl + scroll | Zoom in / out around the pointer |
| Scroll over the lanes (when zoomed in) | Move left / right in time; over the name column it still moves up / down |
| Shift + scroll over the lanes | Move up / down |
| U | Show only animated properties |
| Arrows (on a curve handle) | Move the handle (Shift ×10, Alt ×0.1) |

## Expression box

| Keys | What it does |
|---|---|
| Ctrl+Space | Open the suggestion list |
| Up / Down (list open) | Choose a suggestion |
| Enter or Tab (list open) | Insert the suggestion |
| Esc (list open) | Close the list |
| Enter | Save the expression (when valid) |
| Shift+Enter | New line |
| Esc | Drop what you typed |

## Number fields

| Action | What it does |
|---|---|
| Drag up/down on the field | Change the value |
| Hold Shift while dragging | 10× faster |
| Hold Alt while dragging | 10× slower |
| Type `+=10` or `-=10` | Add to or subtract from the current value |

## Export video dialog

| Keys | What it does |
|---|---|
| Press a layer's box under Layers and drag up/down | Tick (or untick) every layer you pass |

## Tracks (Studio tab)

| Keys | What it does |
|---|---|
| Alt+Up / Alt+Down | Reorder tracks |
