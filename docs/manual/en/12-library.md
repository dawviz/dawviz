# Library

The **Library** tab (next to Preview, Editor and Settings) is where you find video styles, note styles, easing curves, particles, note motions, fonts and backgrounds shared by the community. Every file is checked before it is used, so you don't have to worry about a file being changed on the way.

## Browse

- The **Catalogue** column on the left filters by type: **Video style**, **Note style**, **Easing curve**, **Particles**, **Note motion**, **Font**, **Background** (only the types the catalogue has). The number on the right is how many items there are.
- **Find a preset** searches names, authors and codes (for example `VS-003`).
- **All**, **Installed** and **Updates** filter by state.
- When the catalogue has video styles in more than one frame shape, the row **All shapes**, **16:9**, **1:1**, **9:16**… keeps only the styles with that shape.
- Each card has a preview picture, its own strip of bars (the file's fingerprint: the same file always draws the same strip), a code, a trust label, licence, name, author and file size. Pictures are only drawn when a card scrolls into view, so a long catalogue still opens quickly. Styles with Sheet music need the score written first, so their picture shows up a little later.

### Trust labels

- **Official:** an example made by the DAW Visualizer project.
- **Reviewed:** checked by community reviewers; their names are in the details column.
- **Community:** passed the automatic checks (licence, size, safe content), but no reviewer has looked at it yet.

Hover over a label for a short explanation.

Click a card to see its details on the right: a large picture, trust, author, licence, frame shape, size and SHA-256 code (with ✓ **checked** once the file has been downloaded and matches).

## Preview on the sample project or on yours

The **Preview on** switch above the cards picks the song used for the pictures:

- **Sample project:** the sample project that comes with the app (the same song as **Try the sample project**). The picture may be one the contributor sent in.
- **My project:** draws video styles on the song you have open. You can only pick it once a project is open; then the Library picks it for you.

## Install and use

- **Video style:** click **Install**. The style appears in the **Video styles** column of the Preview tab, without reloading the page. Click **Use in project** to use it now; **Remove** takes it off the list. If you delete that style in the **Video styles** column, the Library shows **Install** again so you can get it back.
- **Note style:** click **Use in project** to change how the Piano Roll draws notes in the open project. You can undo it like any other change.
- **Easing curve:** click **Install**. The curve goes into the **Easing library** of the Timeline (Graph mode) and works on any keyframe. **Remove** takes out that curve only; if you changed a curve with the same name, your version is kept.
- **Particles:** click **Use in project** to add a new Particles layer to the open project.
- **Note motion:** click **Use in project** to make the Piano Roll use that motion (Settings › **Note animation**, set to **Custom (build your own)**).
- **Font:** click **Install** (a project must be open). The font goes into the session's assets, can be picked in text styles, and travels with the session and the Project Pack. Only fonts with an open licence (such as OFL) are accepted.
- **Background:** click **Install** to add the picture to the session's assets (usable in an Image layer), or **Use as background** in the details column to make it the frame's background.
- When the catalogue has a newer version of a file, the button turns into **Update**.
- **Use in project** and **Install** for fonts, backgrounds, particles and note motions are dimmed until a project is open (hover to see **Open a project first**).

## When something goes wrong

- **Not installed** (red icon): the downloaded file does not match its checked code, or could not be read. The app does not use it.
- **Withdrawn:** the moderators have pulled this item (for example over its licence). It cannot be installed; if you installed it, you can remove it.
- **No preview:** the picture for this item could not be drawn (for example the browser blocks drawing); you can still install and use it.
- **Offline:** the Library uses the copy of the catalogue saved last time. **Catalogue not available:** the built-in styles still work as usual.

To send in your own preset without using Git, see the [contribution guide](../../COMMUNITY-CONTENT.md) section 5.
