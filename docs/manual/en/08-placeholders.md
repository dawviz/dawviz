# Putting live numbers into text

Text in the video can change with the music. Type the name of a value in curly brackets, for example `{bpm}`, and the video replaces it with the real value at every moment. It works in any text: a text box you add yourself, the title, clock labels, the note counter lines…

## Add a text box

1. Open the **Studio** tab, open the Timeline (Ctrl+J), press **Add** at the top left of the Timeline and choose **Text box**.
2. The new box appears in the middle of the frame. Type in the **Text** field under **Settings**. Press Enter for a new line; click outside the field to apply.
3. Font, colour, outline, shadow and so on are in the **Text** section like any other text. **Values in the text** lets the numbers have a different look from the rest.

For example `{title} - {bpm} BPM` becomes `Demo Song - 120 BPM`.

Under each text box, the `{bpm}` and `{title}` buttons insert that name at the cursor with one click. Or type `{` and the app suggests the names; click one to insert it.

For ready-made text, pick **Text…** in the **Add** menu: besides the usual templates there are **Section name** (`{section}`), **Countdown to the next section** (`→ {next_section}  {next_section_in:m:ss}`), **Key, major or minor** (`{key} {scale}`) and **Key with confidence** (adds a `{key_confidence}` line).

## In the built-in widgets

Built-in widgets look the same as before. In **Advanced** mode, the text of every line (title, artist, clock labels, the "no chord" text, and the templates of the note counter, live notes, chord and progress bar) can be edited and can use any value below.

## Values

| Type | Gives |
|---|---|
| `{title}`, `{artist}` | title and artist from the project |
| `{time}` | the playing position, like `1:35` |
| `{elapsed}` | same as `{time}` |
| `{remaining}` | time left |
| `{total_time}` | length of the whole song |
| `{bpm}` | tempo at that moment (up to two decimal places, trailing zeros dropped) |
| `{sig}` | time signature, like `4/4` |
| `{bar}`, `{beat}` | current bar and beat |
| `{phase}`, `{next_phase}` | name of the current phase and of the next one (empty when none) |
| `{phase_remaining}` | time until the next phase starts (last phase: until the end of the song) |
| `{phase_elapsed}` | time spent in the current phase |
| `{phase_no}` | phase number (1 is the first phase, 0 means before the first one) |
| `{chord}` | the chord being read; empty when there is none |
| `{notes}` | every note sounding now, low to high, like `C4 E4 G4` |
| `{rhythm}` | gaps between the most recent note onsets, in **sixteenth notes** (a sixteenth of a 4/4 bar), like `3 3 2`. Notes off the grid show a decimal (`2.5`) |
| `{bass}` | the lowest note of each recent onset: the degree against the **key note** (`1 1 4 ♭2`) when you set the key in the Studio tab, otherwise note names (`C2 C2 F2`) |
| `{lengths}` | lengths of the most recent notes as **fractions of a quarter note**, like `1/2 1/8 3/2` |
| `{pitch_classes}` | names of the notes sounding now, without octave, low to high: `C E G` |
| `{played}`, `{total}` | notes played so far, all notes |
| `{events_pct}` | percent of events so far (with `%` in the note counter, like `{pct}`) |
| `{events}`, `{events_total}` | events so far, all events; each note has two events (start and end), so the total is twice the note count |
| `{pct}` | share of notes played, whole number |
| `{key}` | the name of the key's tonic note (without major/minor); empty if unknown |
| `{scale}`, `{key_confidence}` | whether the key detected over the last 16 seconds is `major` or `minor`, and how confident that detection is (with `%`) |
| `{section}`, `{next_section}` | the current section name and the next one (from the project markers; without markers, from the phases) |
| `{next_section_in}`, `{section_elapsed}` | time until the next section and time since the current one started (a time, e.g. `{next_section_in:m:ss}`) |
| `{section_no}` | the number of the current section (1, 2, …) |
| `{degree}` | the degree of the sounding chord in the key, for example `VIm7`; if the key is unknown, the chord name |
| `{next_chord}`, `{next_degree}` | the next chord (a name different from the sounding chord) and its degree |
| `{chord_count}` | how many times the chord has changed up to now |
| `{lows}`, `{mids}`, `{highs}` | percent of the audio energy in the low (below 250 Hz), middle and high (above 4 kHz) bands |
| `{level}` | the current sound level in dB, over the last 400 ms |
| `{level_avg}`, `{peak_db}` | the average and the peak sound level in dB |
| `{lufs_m}`, `{lufs_s}`, `{lufs_i}` | real loudness in LUFS (K-weighting from ITU-R BS.1770, EBU R128 gating), one decimal: momentary (last 400 ms), short-term (last 3 seconds), integrated (from the start up to now, ignoring parts below −70 LUFS and parts 10 LU below the running average) (0.15.0) |
| `{correlation}` | left/right correlation over the last 400 ms, from −1 to 1, two decimals (1 = mono, 0 = two unrelated channels or silence, −1 = out of phase) (0.15.0) |
| `{width}` | stereo width from 0 to 1, two decimals (0 = mono, 0.5 = one channel only, 1 = out of phase) (0.15.0) |

`{tempo}` is the old name of `{bpm}`: it still works and gives exactly the same result, but the app no longer suggests it.

Values follow the tracks that are showing (see the [Studio tab](02-preview.md) to hide or solo tracks). To make one widget read only some tracks, use **Tracks** in its **Settings**: **Choose** and click the tracks you want. Press and hold, then drag over several rows to select or clear them quickly (the whole drag is one undo step); **Select all** and **Clear all** sit above the list. The ↺ button beside **Tracks** (or Alt+click on that word) goes back to **All showing**. The text box has it in Basic mode; the note counter, live notes and chord have it in Advanced.

Note and chord names in the placeholders (`{notes}`, `{chord}`, `{bass}`, `{pitch_classes}`, `{name}`) follow the project-wide **Note names** setting. The [analysis widgets](10-analysis-widgets.md) have names of their own: Key (`{key}`, `{scale}`, `{confidence}`), Section name (`{section}`, `{next}`, `{next_in}`, `{section_no}`, `{section_elapsed}`), the Note grid's notes-sounding line (`{poly}`). Sections and key also have general names in the table above, so a text box can show the same as those two widgets.

Some widgets have names of their own, and those win over the general ones: live notes has `{name}`, `{velocity}`, `{track}`, `{pitch}`; the progress bar has `{elapsed}`, `{total}`, `{remaining}`, `{pct}` for the song's time (there `{total}` is the song length, not the note count).

The key behind `{key}`, `{degree}` and `{next_degree}` is the tonic you set in the Studio tab; if none is set, it is found from the last 16 seconds. For `{degree}` and `{next_degree}` the key is found when the chord starts and stays the same until the chord ends, so the degree matches the Pitch wheel and the Chord degrees widget.

`{chord}` and `{degree}` give the same chord name as the Chord widget (Held mode) and the Pitch wheel when they read the same tracks; with different tracks the names can differ.

`{lows}`, `{mids}`, `{highs}`, `{level}`, `{level_avg}`, `{peak_db}`, `{lufs_m}`, `{lufs_s}`, `{lufs_i}`, `{correlation}` and `{width}` need an audio file; with no audio they show "—" (the LUFS values also show "—" in silence below −70 LUFS, and `{lufs_i}` has no number during the first 0.4 seconds). `{level}`, `{level_avg}` and `{peak_db}` are dBFS from the average loudness (RMS), **not LUFS**; for standard loudness use `{lufs_m}`, `{lufs_s}` and `{lufs_i}`. A mono file counts as two identical channels.

## Choosing how a number looks

Add a colon and a pattern: `{name:pattern}`.

- **Numbers.** The zeros after the dot are the decimal places. The zeros before the dot are the minimum digits; shorter numbers get zeros in front.
  - `{bpm:0}` gives `120`, `{bpm:0.00}` gives `120.50`, `{bar:000}` gives `007`.
  - For `{bpm}`, `{tempo}`, `{bar}`, `{beat}`, `{played}`, `{total}`, `{pct}`, `{phase_no}`.
- **Time.** `m` is minutes, `ss` seconds, `S` thousandths of a second (1 to 3 letters).
  - `{time:m:ss}` gives `2:05`, `{time:mm:ss}` gives `02:05`, `{time:m:ss.SSS}` gives `2:05.789`, `{time:h:mm:ss}` gives `1:02:05`.
  - For `{time}`, `{elapsed}`, `{remaining}`, `{total_time}`, `{phase_elapsed}`, `{phase_remaining}`.
- **Note list.** What follows the colon goes between the notes: `{notes:, }` gives `C4, E4, G4`; `{notes:-}` gives `C4-E4-G4`. Works for `{notes}`, `{rhythm}`, `{bass}`, `{lengths}`, `{pitch_classes}`; for example `{bass: → }` gives `1 → 1 → 4 → ♭2`. These values use the 8 most recent note onsets of the visible tracks (or the tracks chosen for the widget).

With no pattern, the default look in the table above is used.

Percentages come without a `%` sign; type it yourself: `{pct}%`. (In the note counter and the progress bar, `{pct}` already includes `%`; the note counter also follows its **Decimal places** field. Type `{pct:0.0}` there for the bare number.)

## When you mistype

- An unknown name (`{bmp}`) or a wrong pattern (`{bpm:m:ss}`): the text stays as typed in the video and the app shows a warning when the preset opens.
- To show a real `{`, type two: `{{` gives `{`. For example `{{bpm}` gives `{bpm}`.
