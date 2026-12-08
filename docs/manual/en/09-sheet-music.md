# Sheet music

The **Sheet music** widget writes the notes of your project as a two-staff score (treble and bass clef), like printed music. While the song plays, the sounding notes light up and grow, and played notes change colour. The exported video looks exactly like the Studio tab.

## Add sheet music

1. Open the **Studio** tab, open the Timeline (Ctrl+J), press **Add** at the top left of the Timeline and choose **Sheet music**.
2. The app writes the score from the notes of your tracks. This takes from under a second to a few seconds depending on the song; meanwhile **Settings** shows "Writing the sheet music…".
3. When it is done, **Settings** shows the number of pages, bars and the key (for example "64 pages, 128 bars, key A minor"). If something needs your attention, a yellow line below explains it.

The ink colour follows the frame background: dark ink on a light background, light ink on a dark one.

## Choose tracks

Under **Tracks**, keep **All showing** or press **Choose** and keep only the melody and chord tracks. Drum tracks (channel 10) are always left out. With many instruments, choosing fewer tracks gives an easier score, because every note goes onto two staves like a piano part.

## Common settings

- **Music font**: **Engraved** (like printed music), **Handwritten** (pen strokes, handwritten text), **Old style** (thin lines) or **Your font** (a SMuFL music font you load).
  - With **Your font**, pick the font in **Font file**, or press **Load a font file…** to add a SMuFL music font (for example Bravura, Leland, Petaluma; a WOFF2, WOFF, TTF or OTF file). A font that is not a SMuFL music font shows an error in the status area and the score is not drawn.
  - Symbols missing from the font are drawn with **Engraved**. Spacing and line thickness always follow **Engraved**; only the symbol shapes come from your font.
  - The font is kept with the session's files and travels in the Project Pack and preset packs. Opened somewhere without the font, the score uses **Engraved** with a warning; load the font file again to fix it. The exported video uses the same font as the preview.
- **Layout**: **Pages** (default) shows one page at a time and turns it; **Scrolling** lays the whole song out as one long line that runs past a fixed playhead (set **Playhead position** across the widget width; turn the playhead on in the drawing group). The music glides instead of jumping at bar lines; a note may reach the playhead slightly early or late, but it still lights up exactly when it sounds. **Staff shown** (Scrolling only, 0.15.0): **Both, fit** (default; both staves, window fits the note range), **Both, fixed** (both staves in a fixed vertical window; combine with **Bass staff ink colour** to give the treble and bass staves different colours in one widget), **Treble** or **Bass** shows one staff in a fixed vertical window (independent of the project's note range); stack two widgets, one treble and one bass, to get two separate staves like reference video 5. **Scroll speed** (Scrolling only): **Follow notes** (default) glides with the notes, slowing down and speeding up a little with how dense the music is; **Steady** moves at exactly one constant speed from start to end, the look of a continuous-scroll score video: the score is re-spaced so each bar's width is proportional to its real duration (a sparse bar is as wide as a dense bar of the same length), so notes still reach the playhead on time (under 0.1 s off on the test piece). The price is a much longer score, a speed set by the densest bar, and whole-bar rests no longer count as time markers. **Score stretch (×)** (only with Scrolling + Steady, 0.15.0; 1 to 6, default 1) multiplies that shared speed, so the score scrolls slower and the notes sit farther apart (2 is half as fast); notes still reach the playhead on time. Changing it re-engraves the score, which takes a few hundred milliseconds. In Scrolling the page-only boxes (**Bars per line**, **Lines per page**, the page fade time) are hidden.
- **Bars per line**: bars on one line; 0 fits them to the width. **Lines per page**: when a page ends the next one appears.
- **Ink colour**, **Colour of the playing note**. Choose **Track colour** to colour playing notes by track.
- **Playing note size**: 1 means no growth; 1.35 is a third bigger.
- **Keyframes for colour and glow**: in the widget's Animation section, pick a drawing property of the score to keyframe: colours (ink, played, playing, playhead, whole-score glow), **Glow**, glow size, opacities, zoom, glow look, writing time and the numbers of the Erase notes group. When the playing colour changes over time the note glow follows it, so the glow can be multi-coloured. Engraving properties (font, bars per row, quantisation…) cannot be keyframed because changing them forces a re-engrave.
- **Glow**: brightness of the halo around playing notes; 0 turns it off.
- **Playhead**: **None** (only the notes light up) or a moving **Line**.
- **Whole-score opacity**: fades everything (notes, staff, glow, playhead); 1 is fully opaque. Use it to make the score a background for other widgets.
- **Hand-drawn wobble**: makes the staff lines and symbols wave slightly as if drawn by hand; 0 turns it off. Goes well with the **Handwritten** font.
- **Ring around the playing note** (0.15.0): when a note reaches the playhead, a thin circle expands around it and fades, like reference video 5; no need to draw a shape and keyframe it for every note. **Ring size** is the final radius as a multiple of the note head (default 2.4); in Advanced mode there are also **Ring time (ms)**, **Ring thickness**, **Ring strength** and **Ring colour** (untick it to use the playing-note colour). The ring does not follow the note's zoom.
- **Whole-score glow**: adds a glow around every stroke on the page, not only the playing notes.
  - **Always on**: glows for the whole song.
  - **Beat**, **Bar**, **Seconds**: lights up, then goes dark, and repeats with the song's beat or by seconds.
  - **One glow cycle every …** (shown with the pulse modes): beats, bars or seconds per cycle. For example Seconds with 4 glows and fades every 4 seconds; Beat with 0.5 does it every half beat.
  - **Pulse style**: **Breathe** (fades up and down), **Flash** (bright at the start of the beat, then fades out), **On / off** (on for the first half, off for the second).
- **Write notes by hand**: in the group title, choose **Notes appear**.
  - **All at once**: every note of the page shows as soon as the page turns.
  - **Written in turn**: each note (head, stem, flag, accidental, rest, beam) only shows when its turn comes, written from left to right within **Time to write one note**. Writing starts half of that time before the note sounds. Staff, clefs, key signatures and bar lines show from the start. Use it with **Hand-drawn wobble** and the **Handwritten** font to look like live handwriting.
- **Erase notes**: in the group title, choose when notes are erased.
  - **Never**: notes stay until the page turns.
  - **After bars**: every note is erased **Erase after … bars** after it stops sounding; 0 erases it as soon as it ends.
  - **Random**: as above, but only a share of the notes is erased, set by **Share of notes erased** (0.3 is about three in ten). Which notes are erased is fixed: playback, seeking and export always match.
  - **Erase style**: **Fade out** or **Wipe away** (the note disappears from right to left).

## In Advanced mode

- **Shortest note** (eighth, sixteenth, thirty-second), **Allow triplets**, **Prefer simple rhythm**: decide how rhythm is rounded when writing. A higher **Prefer simple rhythm** gives fewer odd note values.
- **Voices per staff** (1 or 2) and **Lowest note on the treble staff** (MIDI number; 60 is middle C).
- **Key**: **Guess** or **Set**. When set, choose the **Key signature** and turn on **Minor key** if needed.
- **Bar numbers**, **Bar number size** (1 is the default, small; 2 is double; from 0.5 to 4) and **Tempo mark** at the start. Bar numbers appear at the start of each line.
- Colour and opacity of played notes, opacity of coming notes, **Staff and static symbols opacity** (staff lines, clef, bar numbers, ties): lower it for a faint staff with clear notes.
- **Size change**: **Pop** (grows, then returns within **Pop length**) or **While held** (stays big while the note sounds).
- **Glow size**, **Glow look**: **Halo** or **Soft** (slower). Soft makes export slower, especially in Firefox.
- Playhead colour and width.
- **Erase time (ms)** of the Erase notes group, and **Erase seed**: change it to erase a different set of notes.
- **Wobble changes per second**: 0 keeps the wobble still; 8 to 12 makes the drawing feel alive. **Wobble seed**: change it for a different wobble.
- **Place on page** (top or middle) and **Page turn fade**.
- With **Whole-score glow**:
  - **Whole-score glow strength** and **Lowest glow**. A lowest glow above 0 keeps a faint glow when the pulse is off.
  - **Whole-score glow colour**: untick it and each stroke glows in its own colour. On a light background the app picks the playing-note colour, because a glow in dark ink looks like a smudge.
  - Whole-score glow makes export slower: Always on takes about half as long again; the pulse styles cost less.

Settings at the start of the list (music font, bars per line, bar number size, shortest note, triplets, key…) make the app write the score again. Colours, size, glow, playhead, wobble, handwriting and erasing change at once.

## When the score looks wrong

- **Notes still light up on time.** The app rounds the rhythm only to write a readable score. The moment a note lights up comes from the real note, so the picture never drifts from the sound.
- **"Only …% of the notes sit on the beat grid"**: the song was played freely, without a click (for example recorded from a keyboard with no metronome). The rhythm in the score will be wrong. Build a tempo map for the song in your DAW and export the file again.
- **Messy rhythm with odd triplets and ties**: the song was played slightly off the beat. In Advanced, choose an eighth or sixteenth as **Shortest note**, turn off **Allow triplets** and raise **Prefer simple rhythm**.
- **"The key of the song is unclear"** or a wrong-looking key signature: choose **Key** → **Set** and pick the key signature.
- Very high or very low notes show many ledger lines; this version has no 8va sign yet.
- Long songs in **Scrolling** mode: tested up to about 10 minutes and 11,000 notes (dense, both hands); the score builds in about half a second and scrolls as smoothly as a short song. Longer songs have not been tried. Changing an option rebuilds the whole song, so expect a short wait.

## Exporting video

The score in the video matches the Studio tab exactly. If the sheet music is still being written, the Export video dialog says "The sheet music is still being written" and waits before **Start export** can be pressed.
