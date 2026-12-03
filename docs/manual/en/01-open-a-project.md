# Opening a project

[Contents](README.md) · [Tiếng Việt](../01-mo-du-an.md)

## Open a file

Drop your project file in the middle of the screen, or click there to choose one. When a project is already open, use **Open file** at the top to open another. If the new file can't be opened, the current project stays open.

Before a project is open, the top bar says **No project yet** where the file name goes; the **Editor** tab, the **Basic · Advanced** switch and **Export video** look faded. The tab and the switch still work (the Editor asks you to open a project first); **Library** and **Settings** work as usual.

The app reads:

| Software | File |
|---|---|
| Ableton Live | `.als`, `.alp` packs |
| Reaper | `.rpp` |
| FL Studio 12 or newer | `.flp` |
| Logic Pro | `ProjectData` (the file inside a `.logicx` package), or the `.logicx` compressed into a `.zip` |
| Pro Tools (version 8 or newer) | `.ptx`, `.ptf` |
| Steinberg Cubase (partial, no notes yet) | `.cpr` |
| Bitwig Studio, Studio One and other software that saves DAWproject | `.dawproject` |
| Any software that exports MIDI | `.mid`, `.midi`, or `.kar` (karaoke MIDI: the same format as `.mid`, with the lyrics stored in the file) |

Don't have a project at hand? On the first screen click **Try the sample project** to open a ready-made one.

**FL Studio:** `.flp` files from version 12 or newer open directly. Each instrument in the Channel Rack becomes a track, and only the notes of Patterns placed on the Playlist are shown. Audio clips and plugins are not read, and automation is read only for track volume and pan (other kinds are skipped, with a warning). The tempo is the project's starting tempo; if the song changes tempo along the way, enter the tempo in the **BPM** box or use the tempo table in Advanced mode (see [Preview](02-preview.md)). For versions older than 12, or to show Patterns that aren't on the Playlist: in FL Studio choose File → Export → MIDI file, then open the `.mid` you exported.

**Logic Pro:** a Logic project is a `.logicx` folder, so it can't be dropped as it is. In Finder, right-click the project and choose **Compress**, then drop the `.zip`; or choose **Show Package Contents**, open `Alternatives` and a numbered folder, and drop the `ProjectData` file. Each instrument with a MIDI region becomes a track; the notes of MIDI regions placed on the timeline, the tempo, the time signature and the markers are shown. Not read yet: audio, plugins, the mixer, automation, looped regions (shown once, with a warning) and notes placed before bar 1. If the project has several Alternatives, only the first one by name is read, with a warning. Apple doesn't publish this format, so it is read by reverse engineering and has only been tried on a few Logic Pro 11 and 12 projects; if the result looks wrong, export MIDI from Logic (File → Export → Selection as MIDI File) and open the `.mid`.
**Pro Tools:** `.ptx` files (version 10 or newer) and `.ptf` files (versions 7 to 9) open directly; only MIDI tracks and their notes are read. The app cannot read Pro Tools tempo and time signature yet, so it uses a fallback of 120 BPM and shows a warning: enter the tempo in the **BPM** box. Audio, automation, markers and the old `.pts` files (versions 5 and 6) are not read; if you need them, use File → Export → MIDI in Pro Tools and open the `.mid` file. Versions 8 and 12 have been tested; versions from 2018 on have not been checked against a real file. DawViz is not affiliated with Avid.
**Cubase:** `.cpr` files open but **the notes are not read yet**: the app takes only the mixer channel names as (empty) tracks, the starting tempo and time signature, and the fader levels, and says so when it opens. To get the notes, in Cubase 14.0.20 or newer choose File → Export → DAWproject and open the `.dawproject` file (that export has no tempo track), or export MIDI and open the `.mid` file. A tempo that changes during the song is not read yet: enter the tempo in the **BPM** box or use the tempo table in Advanced mode.

**Bitwig:** `.bwproject` files can't be opened directly yet. Save as `.dawproject` instead (File → Export → DAWproject).

**Ableton Live:** only clips in Arrangement view are read. Clips that exist only in Session view won't show.

**`.alp` packs** can hold several songs. The app picks the largest one and tells you.

## Reaper projects that use external `.mid` files

Some Reaper projects don't keep their notes inside the `.rpp` file; they point to `.mid` files next to it. In that case the app shows a box listing the files it still needs.

- Click **Add .mid files…** or drop the files on the box. You don't need to choose the `.rpp` again.
- The files are usually next to the project file or in the project's Media folder.
- Names are matched ignoring upper and lower case; spaces and underscores count as the same.
- You can also choose the `.rpp` and its `.mid` files together from the start.

## Warnings

If something in the file needs your attention, a yellow bar appears above the preview, for example "2 warnings". Click it to see the full list. Each warning has a **Technical detail** part in case you want to report a problem.

Warnings don't stop you from working. Common ones:

- **No tempo found:** 120 BPM is used. If the song isn't at 120 BPM, the notes will drift from the audio.
- **Some notes never ended:** those notes are extended to the end of the song.
- **Some automation isn't read yet:** the picture is still right; only brightness that follows automation may be missing.
- Warnings marked **[to be verified]** are places where the app had to guess how to read the file. If notes look off exactly there, please tell us, with the file if you can.

## Formats that need a schema

A file with an unknown extension, or a binary format with no built-in reader (for example `.flp`, `.bwproject`), shows the **This format needs a schema** box. Press **Load schema** and choose a `.json` file that describes your file's structure ([how to write a schema](https://github.com/dawviz/dawviz/blob/main/schemas/README.md)). The schema is checked before use; if it doesn't match, the app says so and the file isn't read. Press **Remove** to unload a schema. Schemas travel with the project pack when you save one.

## No notes at all

If the file opens but no notes are found:

- Reaper: check whether external `.mid` files are missing (see above).
- `.alp` packs: try another song in the pack.
- Ableton Live: check that the clips are in Arrangement view.
- A `.mid` from other software: open it again in that software and check it has notes.
