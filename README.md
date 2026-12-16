# Graph Color Legend

Your graph is a map of your notes. This is its legend and control panel.

![Coloring a graph, highlighting a group and pointing at a node](screenshots/demo.gif)

## What it does

- Lists the graph's color groups in a small legend, with how many nodes each one colors. Works in the global and the local graph, on desktop and mobile.
- Colors a graph that has no colors yet: suggests color groups by folders, tags or a property, and creates the ones you choose in one step.
- Point at an entry to highlight its notes. Click to keep it highlighted, or show only the highlighted nodes.
- Shows at a glance which notes are in several color groups: a ring in the colors of their other groups around the dot.
- Point at a node to see its row in the legend and its group glow on the graph; the notes it shares another group with pulse.
- Find any word from your notes on the graph: type it in the legend's search, see the matching notes light up, and open a note at the found place.
- Shows the tags, properties and folders of the notes in the graph. Turn any of them into a color group in one step.
- Gives a local graph the colors of the global graph in one press.
- Drag entries to reorder groups. A warning appears when a group above takes a group's notes, or when two colors are hard to tell apart.
- Rename an entry only in the legend, or rename a tag in all notes after a preview of every note that will change.
- Undo and redo every change, tag renames included.
- Put the legend in a corner or drag it by its title anywhere on the graph. Choose a roomy list or a compact view.
- Copy the legend as a picture or save it in the vault, for notes and slides.
- Save the whole look of the graph as a named view (color groups, filters, display, forces, a local graph's depth) and switch views in one click. Open every new local graph in the view you choose, so its depth and filters do not start over.
- Search, resize and collapse the legend; it and its sections open and fold smoothly. Looks like part of your theme: its buttons, icons, highlights and text size; with Obsidian's own theme it keeps the bright colors of 4 Humans. Available in 13 languages. Needs Obsidian 1.13 or newer.

![The legend in the corner of the graph; rings mark the notes in several groups](screenshots/screenshot-legend.png)

![Rings around the notes that are in several color groups](screenshots/screenshot-rings.png)

![The window that suggests color groups](screenshots/screenshot-color-the-graph.png)

![Highlighting one group](screenshots/screenshot-highlight.png)

![Pointing at a node: its group stays lit, its rows light up in the legend, and the line under the legend names its groups](screenshots/screenshot-node.png)

![Pointing at a note in two groups: the other notes of its second group pulse](screenshots/node-pulse.gif)

![Saving the look of the graph as a view](screenshots/screenshot-views.png)

## Names in the legend

Added a new color group? Give it a name: rename the entry in the legend, or describe the group in a note. A group without a name shows its query in italics, and its menu offers "Give it a name".

A note describes a group with two properties:

```yaml
graph-legend: "tag:#work tag:#meeting"   # the group's query, as in the graph settings
graph-legend-name: "Meetings"            # optional short name; without it the note's title is used
```

The query is matched by meaning: `#work`, `tag:#Work` and `tag:#work` with extra spaces all find the same group. The entry's menu gets "Open page".

Each entry takes its name from the first of these that exists:

1. `graph-legend-name` in the note that describes it.
2. The name you gave it in the legend, for groups without a describing note.
3. The title of the note that describes it.
4. The query itself, made readable: `[status:done]` becomes `status: done`, `tag:#work tag:#meeting` becomes `#work #meeting`.

Renaming an entry in the legend writes to the note when the group has one, so you and your AI agent always see the same name. Otherwise the plugin keeps the name, and moves it into the note once a describing note appears.

## Vaults kept by AI agents

**The problem.** If an AI agent (Claude Code, Codex, Cursor, Gemini and others) adds color groups to your vault, the new groups show up in the legend as raw queries, for example `#work #meeting` instead of "Meetings", or `path:Journal/Daily` instead of "Daily notes". The agent does not know that the legend needs a name. It also tends to pick a color close to one the graph already has, and to put the new group below a group that takes its notes.

**The fix.** Add this rule to the agent's instructions file (`AGENTS.md`, `CLAUDE.md` or similar):

```
When you add a color group to .obsidian/graph.json:
1. Find or create the note that describes the group.
2. In its front matter, add: graph-legend: "<query>" (the group's query from graph.json)
3. For a short legend name, also add: graph-legend-name: "<name>"
4. For its color ("rgb" in graph.json), take the first number of this list that no group has yet: 15079755 = #E6194B, 3978315 = #3CB44B, 4416472 = #4363D8, 16089649 = #F58231, 9510580 = #911EB4, 15741670 = #F032E6, 4626832 = #469990, 10117924 = #9A6324, 8421376 = #808000. If all are taken, pick a color that is easy to tell apart from the others.
5. Put the group above every group that already matches some of the same notes: a note takes the color of the first group that matches it.
6. Do not edit the Graph Color Legend plugin's data.json.
```

The plugin's settings have a button that copies this rule: **For AI agents**, **Copy the rule**. The button fills step 4 with the palette colors that show on the theme you use now; the list above holds the ones that show on a dark and on a light theme alike. Each color is given twice, as the number `graph.json` stores and as its hex code, so the agent copies a number and you can read the color.

**Tell the agent what the colors mean.** The command **Copy legend as text** (also in the right-click menu of the legend's header) copies the color groups as a short list: name, query, color and number of notes, in the order the graph applies them. Paste it into a chat with the agent or into a note.

**Why a note property.** The agent already works with notes, so the rule is easy for it to follow. The name also survives sync and reinstalling the plugin, which names kept in the plugin's settings do not. And it works both ways: when you rename such a group in the legend, the new name lands in the note, where the agent reads it.

**Changes appear at once.** Obsidian reads `graph.json` only at startup, so a group the agent adds while Obsidian is open normally shows up only after a restart. The plugin looks at the file every two seconds: new, changed and reordered groups go to the graph at once, with a short note in the legend and **Undo**.

**Removed groups wait for you.** A group that disappears from the file is not taken off the graph by itself, because an agent can delete one by mistake and nobody would notice. A window opens in the middle of the screen (when a graph is open and you are not typing) and lists those groups with their colors and names. Each has a switch, on by default: **Keep checked** puts the checked groups back into the file, **Remove all** removes them. Closing the window decides nothing: the legend shows a bar with **Review**, and the window comes back the next time Obsidian starts. Groups removed while Obsidian was closed are found at startup the same way. A group that keeps its place and color but gets a new query (a renamed tag) counts as edited, not removed.

## Privacy

Everything runs inside Obsidian on your device. The plugin makes no network requests, sends nothing anywhere, collects no statistics and keeps no data outside your vault.

It reads `.obsidian/graph.json` every two seconds to show changes made outside Obsidian, and writes to it only the color groups: when you reorder or edit groups, restore them, or keep groups that were removed outside Obsidian. Filters, forces and other graph settings in the file are left as they are.

While the search box is open, it reads the text of your notes to find what you type. The text stays in memory on your device and is dropped when you close the search.

Apart from the search, it reads the list of notes only for two features: renaming a tag in all notes, and taking entry names from notes with the `graph-legend` property. It writes to notes only for these too: a tag rename after you confirm it, and the `graph-legend-name` of a note that describes a group you renamed. Changes can be undone with the arrow in the legend.

Details: everything read from files is shown as plain text, settings are checked when loaded, and query parsing is length-capped, so a crafted `graph.json` or `data.json` in a shared vault cannot run code or freeze the app. The bundle imports nothing but the `obsidian` module.

<details>
<summary>All features in detail</summary>

- **Legend on the graph.** Every color group from the graph settings (Groups) is listed with its color. Works in the global graph and in the local graph. Groups with no notes in the graph are left out (a setting).
- **Color the graph.** When the global graph has no color groups, the legend offers to create them. A window suggests groups by folders (when nearly all notes lie in one folder, by its subfolders), by tags (top-level tags; a tag with nested tags such as `#project/site` and `#project/docs` is offered as a family in shades of one color, standing together; a note with several tags takes the rarest one) or by the values of one property, and opens with the way that colors the most notes. Each suggestion shows its color and the number of notes it will color; at most twelve are switched on at first. Switch suggestions off, change colors, then press **Color**. The window is also in the header's right-click menu and in the commands; when the graph already has groups, it suggests groups only for the notes without a color and adds them after yours. Notes are not changed, and **Undo** removes the new groups.
- **From a node to the legend.** Point at a node on the graph and its row lights up in the legend: its color group, its tag, or **No group**. A row out of sight is scrolled into view. On the graph itself, all notes of its group glow, and notes that share another group with it pulse; a pulsing dot keeps the color of its own group. A note can be in several color groups but takes the color of the first one; in the legend the other groups it is in pulse in their own colors as long as the pointer stays on the node, and a line under the rows names them, for example “Atomic Habits: color from Books; also in Projects, Ideas”. With reduced motion turned on in the system settings, nothing pulses: those dots and rows glow steadily and a little dimmer. If such a group is out of the legend because **Hide empty groups** is on (all its notes already take the color of groups above), the line says so and how to show it. Desktop only; a setting turns it off.
- **Rings for notes in several groups.** A note in several color groups gets a ring around its dot, one piece per other group in that group's color, so you see at a glance which notes belong to more than one group and to which. The dot keeps the color of its first group. Zoomed far out, rings are not drawn; a ring holds up to 6 groups. Works on phones too; a setting turns it off.
- **Above other plugins' panels.** If a panel of another plugin floats over the graph (a search bar, a floating note window, a toolbar) and covers the legend, the legend comes above it while you use it: with the mouse over it on a computer, after a touch on a phone. The panel stays visible around the legend and through it. Leave the legend, and the panel is on top again, with its buttons within reach. Obsidian's own windows, menus and notices always stay above the legend.
- **Tags, properties and folders.** Below the color groups, three collapsible sections list the tags, the property values (for example `status: done`) and the folders of the notes that the graph shows, with the number of notes. They can be highlighted like groups; the notes keep their own colors. Folders are the top-level ones; where nearly all notes lie in one folder, its subfolders are listed instead. Each section can be turned off in the settings.
- **The global graph's colors in a local graph.** A local graph keeps its own color groups, and a new one has none. The legend offers **Use the global graph's groups** there: one press copies them (a copy, not a link), **Undo** takes them back, **Not needed** hides the offer. Also in the header's right-click menu and in the commands. A setting, off by default, does it by itself for every local graph that opens without groups of its own.
- **Anywhere on the graph.** Drag the legend by its title to any place on the graph; a short click on the title still collapses it. The place is kept separately for the global and the local graph and stays inside the graph when the window gets smaller. Right-click the header and choose “Back to the corner” to return it.
- **List or compact.** Two styles: a roomy list, or compact rows for many groups and small screens. Switch in the settings, in the header’s right-click menu or with a command.
- **Legend as a picture.** The header’s right-click menu, the picture button in edit mode and two commands copy the color groups as a PNG or save it where the vault keeps attachments. The picture is drawn in your theme’s colors, without buttons. Where the clipboard cannot take pictures (some phones), it is saved instead.
- **Collapsible and resizable.** Collapse the legend to a small button; the state is remembered. The legend and its sections open and fold in one smooth movement, with timing a theme can set; with "reduce motion" in the system they do not move. Drag the free edge or corner of the legend to make it wider or taller (double-click the edge to go back to the automatic size). The size is kept separately for the global and the local graph; long lists scroll.
- **Search.** The magnifier next to the pencil opens a search box that filters all entries by name or query as you type. The cross inside the box clears it, the cross next to it (or Esc) closes it; pressing the magnifier again selects the text so you can type a new search.
- **Readable names.** A name is taken, in this order, from: `graph-legend-name` in a note that describes the entry with `graph-legend: "<query>"`; the name you gave it in the legend; that note's title (the menu then gets “Open page”); or the query itself (`[status:done]` becomes `status: done`, `tag:#work tag:#meeting` becomes `#work #meeting`). Renaming in the legend writes to the describing note when there is one. Unnamed color groups are shown in italics.
- **Menu and edit mode.** Right-click an entry (long-press on phones) for its menu: highlight it, open its page, rename it only in the legend, rename the tag everywhere, or hide it. In edit mode (the pencil button in the legend header) each entry has an eye button with three states: grey — shown, blue — highlighted, crossed out — hidden. The eye in the header goes the same round for all entries at once (highlight all → hide all → show all), and the cross clears all highlights. Hidden entries come back there or in the plugin settings.
- **Rename a tag.** For entries built from tags, the menu offers two ways: a new name only in the legend, or renaming the tag itself in all notes (text and properties, nested tags included, and the `graph-legend` queries of describing notes). Before anything changes you see the list of notes that will be edited and confirm it, and the rename can be undone with the arrow in the legend. The color group in the graph settings is updated to the new tag. The same window lets you change the group's color; it is saved in the graph settings, so the graph and the legend always show the same color.
- **Highlight.** Point at an entry and the other nodes fade. Click it to keep it highlighted, click again to turn it off; several entries can be highlighted at once. Highlights reset when Obsidian restarts.
- **Only highlighted.** With something highlighted, the target button in the header hides all other nodes instead of fading them. A bar under the header says that the mode is on and has a “Show all” button; the target button (also in the collapsed legend) and a command turn it off too.
- **Linked notes.** Highlighting an entry can also keep the notes linked to it bright: for all entries (setting or command) or for one entry from its menu.
- **Counts and warnings.** Each color group shows how many nodes the graph draws in its color. A note gets the color of the first group that matches it, so a group can lose some or all of its notes to a group above; a warning sign then names that group. Groups that share one color are marked too, because they are highlighted together, and so are groups whose colors are hard to tell apart; right-click the entry and its menu starts with what the warning means in words, with **Pick a color that stands out** right under it for a color clash. The check understands simple queries (tags, properties, `path:`, `file:`, `-` to exclude); for other queries the legend shows only the count.
- **Change color.** The menu of a color group has **Change color**: a color picker with the color's hex code next to it. The graph gets the new color as you pick, and **Undo** brings the old one back. The hex code is shown next to every color picker of the plugin.
- **Drag to reorder.** Hold an entry with the mouse and move it: a see-through copy follows the pointer and the other entries make room. An entry moves only within its own section (color groups, tags, properties or folders); outside it, or with Esc, it goes back. The order of color groups is saved in the graph settings (it decides which color a note gets); the order of tags, properties and folders is kept by the plugin only (right-click a section title for the default order). On phones, use the grip in edit mode, since a long press opens the menu.
- **Undo and redo.** Arrows in the legend header undo and redo the legend's changes: order, new groups, sets, colors, hidden entries, names, and tag renames in notes. A tag rename is undone note by note, and only in notes that were not edited after it, so later edits are never lost. After each change a short bar under the header offers Undo right where you work. The history lasts until Obsidian restarts (up to 50 steps); renames of more than 20 MB of notes cannot be undone, and the dialog says so before you confirm.
- **Tag, property or folder → color group.** The menu of a tag, a property or a folder has “Make a color group”: pick a color and whether the group goes first or last. The color offered first is one that is easy to tell from the colors the graph already has.
- **Legend as text.** A command and the header’s right-click menu copy the color groups as plain text: name, query, color and number of notes, in the order the graph applies them.
- **Show notes.** The menu of any entry lists its notes in the graph, with a filter; click a note to open it, or open the same query in Obsidian's search.
- **Graph views.** The bookmark button in the legend header saves what the graph shows now as a named view and applies saved views, for example “Project work” and “Overview”. When saving, choose what the view keeps: color groups, filters (search, tags, attachments, existing files only, orphans), display (arrows, text fade, node size, link thickness), forces, and for a local graph its depth and link directions. Applying a view changes only those parts and can be undone. A view saved in a local graph can also be the one every new local graph opens in, so its depth and filters do not start over; the same choice is in the plugin settings. Views are renamed or deleted in the plugin settings. Sets of color groups saved before 3.0 are views of color groups.
- **Commands.** Undo and redo, show or hide the legend, search the legend and notes, clear all highlights, show only highlighted nodes, highlight linked notes, apply a graph view, switch the compact style, copy or save the legend as a picture, copy the legend as text, color the graph, use the global graph's color groups in a local graph. No hotkeys are set by default; add your own in Settings → Hotkeys.
- **Desktop and mobile.** No Node.js or Electron APIs. Touch targets are larger on phones.
- **Follows your theme.** With any theme other than Obsidian's own, the legend looks as the theme draws its own parts: **Undo** and **Redo** are its plain icons, a button that confirms is its main button, a button that undoes or drops is its warning button, a chosen row looks like the chosen note in its file list and found words like its highlight. With Obsidian's own theme the legend keeps the bright blue, red and green of 4 Humans. The text has the theme's size unless you choose your own. The colors of your groups and the rings stay as you set them.
- **Your language.** The plugin's menus follow the Obsidian interface language: English, Chinese (Simplified and Traditional), French, German, Italian, Japanese, Korean, Polish, Portuguese (Brazil), Russian, Spanish and Turkish. Other languages fall back to English. Names and tags can be written in any script, and emoji work in tags too. Translations other than English and Russian were made without a native speaker; corrections are welcome as issues or pull requests (files in `src/locales/`).

</details>

<details>
<summary>Settings</summary>

- Position: a corner of the graph (top left by default) or anywhere, by dragging the title.
- Style: list or compact.
- Font size from the theme: on by default. Turn it off to set the size yourself.
- Background opacity.
- Highlight on hover: on or off.
- Show in local graph: on or off. A local graph without its own color groups gets an offer to use the global graph's; without that, and with no tags or properties to list, it gets no legend.
- Color local graphs like the global graph: off by default. A local graph that opens without color groups of its own gets a copy of the global graph's groups.
- Hide empty groups: on by default. A color group with no notes in this graph is left out of the legend, also when groups above take all its notes (a catch-all group kept last). Edit mode, with the warning, and search still show empty groups. Turn it off to see every color, for example in a local graph.
- Show notes without a group: on by default. A last row for the nodes that no color group colors (grey on the graph).
- Show tags, show properties, show folders: on or off.
- Highlight linked notes: on or off.
- Show the group of the node under the pointer: on by default. Pointing at a node on the graph lights up its row in the legend and the notes of its group on the graph; the notes it shares other color groups with, and those groups' rows, pulse. Not on phones.
- Rings around notes in several groups: on by default. A ring of the other groups' colors around the dot of a note in several color groups.
- Search in note text: on by default. The legend's search also looks in the text of your notes. Turn it off for a very large vault or a slow phone.
- Show the legend: on or off (also a command).
- For AI agents: a button copies the rule for the agent's instructions file.
- Sets of color groups: rename or delete.
- Entries: rename or hide each entry; reset all names kept by the plugin (names in notes stay).

The gear button in the legend header (or its right-click menu) opens these settings.

</details>

<details>
<summary>If the color groups disappear</summary>

The color groups belong to Obsidian's graph (Settings of the graph view, Groups), not to this plugin. The graph's **Restore default settings** button clears all of them at once, and the legend then has nothing to list. The plugin keeps a copy of the global graph's groups (queries and colors, in its own `data.json`). When all groups are gone, the legend shows a bar with **Restore**; one click puts them back, and the step can be undone with the red arrow. **Not needed** deletes the copy, for when you removed the groups on purpose. The copy follows every change of the groups, so it always holds the last non-empty set. It covers only the color groups: other graph settings reset by that button (filters, forces, display) are not restored. For those, and for a second line of defense, save the groups as a set (palette button in edit mode).

</details>

<details>
<summary>How it works and limits</summary>

Obsidian has no public API for the graph view. The plugin reads the color groups that the graph view itself shows (falling back to `.obsidian/graph.json`) and, for the highlight, lowers the opacity of the nodes outside the chosen group after the graph draws them. The rings and the pulse are drawn the same way, after the graph draws a node, as a child of that node's own dot. For the row of the node under the pointer, it reads which node the graph itself marks as pointed at. All of this is wrapped in checks: if a future Obsidian version changes the graph internals, the highlight switches itself off and the legend keeps working. Tested with Obsidian 1.15.0.

Groups that share exactly the same color are highlighted together, because nodes are matched by color. Two different colors count as hard to tell apart when they lie very close in the OKLab color space, where equal distances look about equally different to the eye: neighboring shades of one color do, red and orange do not.

"Color the graph" writes a folder as `path:Folder/`. The graph looks for that text anywhere in a note's path, so `path:Notes/` also finds the notes in `Meeting Notes/`. The suggested groups are therefore written in an order where each folder keeps its own color, and the legend's warning tells which notes a group above has taken. The Folders section counts a folder the same way, so a folder's row lights up exactly the notes that a color group made of it would color.

Renaming a tag in notes uses Obsidian's own file API (`vault.process`, `fileManager.processFrontMatter`). Tags inside code blocks are not touched. A note is only edited if the tag is still exactly where Obsidian's index says it is; otherwise the note is skipped and listed. Obsidian may rewrite a `tags` property in list form when it saves properties. The undo keeps the texts in memory until Obsidian restarts; for anything older, keep a backup or use version control.

</details>

## Installation

From Community plugins: search for "Graph Color Legend".

Manually: copy `main.js`, `manifest.json` and `styles.css` from the latest release into `<your vault>/.obsidian/plugins/graph-color-legend/`, then enable the plugin in Settings → Community plugins.

## Development

```bash
npm install
npm run dev     # rebuild on change
npm run build   # type check and production build
npx eslint .    # lint with the official Obsidian rules
```

Releases are built and signed by GitHub Actions; see [CONTRIBUTING.md](CONTRIBUTING.md) for how to help with code or translations. See the [changelog](CHANGELOG.md) for what changed in each version.

## Support

Found a bug or have a question? [Open an issue](https://github.com/4-Humans/graph-color-legend/issues) or write to [support@4humans.io](mailto:support@4humans.io).

If the plugin helps you, a star on GitHub helps other people find it.

## Part of one family

Lucent Glass, Lucent Glass Studio, GistWise and Graph Color Legend are made by 4 Humans to work together. Each one works on its own; together they look and behave as one.

- **[Lucent Glass](https://community.obsidian.md/themes/lucent-glass)**, a glass theme for Obsidian. It styles the GistWise search panel and button, and the chosen line in Graph Color Legend glows like any other selected item.
- **[Lucent Glass Studio](https://community.obsidian.md/plugins/lucent-glass-studio)**, the settings of the theme: looks, glass, background, highlight. Its page *Where it glows* covers GistWise and Graph Color Legend too.
- **[GistWise](https://community.obsidian.md/plugins/gistwise)**, search for people and AI agents. On a phone with Lucent Glass, hold the search button to bring it above your note.
- **[Graph Color Legend](https://community.obsidian.md/plugins/graph-color-legend)**, the legend and control panel of your graph's colours.

Update them together: when a feature spans two of them, it needs the new version of both.

## License

[Apache License 2.0](LICENSE) © 2026 [4 Humans](https://4humans.io). See [NOTICE](NOTICE).

---
