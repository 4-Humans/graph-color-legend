# Changelog

What changed in each version of Graph Color Legend, newest first. The same notes are on the [Releases](https://github.com/4-Humans/graph-color-legend/releases) page.

## 3.3.1 (2026-12-16)

- **Family links.** In the README, [Lucent Glass](https://community.obsidian.md/themes/lucent-glass), [Lucent Glass Studio](https://community.obsidian.md/plugins/lucent-glass-studio) and [GistWise](https://community.obsidian.md/plugins/gistwise) now open their pages in the Obsidian community catalog. Nothing else changed.

## 3.3.0 (2026-12-16)

- **One family.** The README says how Graph Color Legend works together with [Lucent Glass](https://community.obsidian.md/themes/lucent-glass), [Lucent Glass Studio](https://community.obsidian.md/plugins/lucent-glass-studio) and [GistWise](https://community.obsidian.md/plugins/gistwise). The plugin itself is the same as in 3.2.2.

## 3.2.3 (2026-12-16)

- **One family.** The README now says how Graph Color Legend works together with [Lucent Glass](https://community.obsidian.md/themes/lucent-glass), [Lucent Glass Studio](https://community.obsidian.md/plugins/lucent-glass-studio) and [GistWise](https://community.obsidian.md/plugins/gistwise). Nothing else changed.

## 3.2.2 (2026-12-14)

Smoother and quicker, most of all on phones.

- The legend opens from its button and folds back into it in one smooth movement, and so do **Tags**, **Properties** and **Folders**: new rows fade in while the rest slides down, folded rows fade out while the rest slides up. Only the rows of that section change; the legend is not drawn again. Themes can set the timing; with "reduce motion" in the system nothing moves.
- A tap on the legend answers at once: the change is shown first and saved after, and one tap draws the legend once.
- The legend no longer looks over the whole screen for panels that might cover it after every tap; it looks again when it moves, changes its size or the window changes.
- On a phone the gear opens the plugin's settings in one movement, without a second jump inside the window, and the window starts sliding in sooner.
- A chosen row with Obsidian's own theme has Obsidian's own background, without a blue bar of its own. Words found in the legend's search take the color the theme gives to found words in Obsidian's search.

## 3.2.1 (2026-12-06)

With a community theme, the legend now looks like part of the theme. With Obsidian's own theme nothing changes.

- **Undo** and **Redo** are the theme's plain icons, without red and green.
- The buttons in the legend's messages are the theme's own: its main button to confirm, its warning button to undo or drop.
- A chosen row looks like the chosen note in the theme's file list; found words, like the theme's highlight.
- The plugin's description tells how it follows your theme.

## 3.2.0 (2026-12-06)

The legend dresses in the colors of your theme.

- **Colors of your theme.** The legend's buttons and highlights now take their colors from the Obsidian theme you use: the selection frame from its accent color, **Undo** and **Redo** from its red and green, with no glow. The bright blue, red and green of 4 Humans stay only with Obsidian's own theme. Switch themes, and the legend follows at once, in every window. The colors of your groups and the rings stay as you set them.
- **Font size from the theme.** New setting, on by default: the legend text has the size of the theme's interface text. Turn it off to choose the size yourself, as before. If you had already changed the size, it stays yours.

## 3.1.0 (2026-12-05)

Notes in several color groups, shown on the graph itself.

- **Rings.** A note in several color groups gets a ring around its dot: one piece per other group, in that group's color, up to 6. The dot keeps the color of its first group, so you see at a glance which notes belong to more than one group and to which. On phones too, where a ring keeps a width you can see on small dots. Zoomed far out, rings are not drawn. New setting **Rings around notes in several groups**, on by default.
- **Point at a node, see all its groups.** On the graph, all notes of the node's group glow, and the notes that share another group with it pulse, each in the color of its own group. In the legend the row of its group lights up, the rows of its other groups pulse, and a line under the rows names them, for example “Atomic Habits: color from Books; also in Projects, Ideas”. If one of those groups is out of the legend because **Hide empty groups** is on, the line says so and how to show it. With reduced motion turned on in the system settings, nothing pulses: dots and rows glow steadily and a little dimmer. Desktop only.
- **Above other plugins' panels.** When a panel of another plugin floats over the graph and covers the legend (a search bar, a floating note window, a toolbar), the legend comes above it while you use it: with the mouse over it on a computer, after a touch on a phone. The panel stays visible around the legend and through it. Leave the legend, and the panel is on top again, with its buttons within reach. Obsidian's own windows, menus and notices always stay above the legend.

## 3.0.0 (2026-12-05)

Graph views, shades for nested tags, and only new Obsidian.

- **Graph views.** Save the whole look of the graph under a name and switch to it in one click from the bookmark button in the legend header. When saving, choose what the view keeps: color groups, filters (search, tags, attachments, existing files only, orphans), display (arrows, text fade, node size, link thickness) and forces; in a local graph also its depth and link directions. Applying a view changes only those parts, and **Undo** brings the graph back as it was.
- **Local graphs that remember.** Choose a view for new local graphs, when saving it or in the settings: every local graph then opens in it, and its depth and filters no longer start over each time.
- **Shades for nested tags.** **Color the graph** by tags now offers `#project/site`, `#project/docs` and `#project/plans` as one family: shades of one color that stand together in the legend, with `#project` itself taking the rest of its notes. Up to four nested tags get a shade of their own.
- **Settings keep up.** The list of views in the settings shows a view as soon as it is saved, renamed or removed, without reopening Obsidian.
- **Your sets are kept.** Sets of color groups saved before become views of color groups and work as before.
- **Obsidian 1.13 or newer.** The settings are drawn only the new way, the one that shows up in Obsidian's settings search. On an older Obsidian, 2.7.2 stays installed.

## 2.7.2 (2026-12-05)

Who makes Graph Color Legend, said more clearly.

- **New license.** Graph Color Legend is now under the Apache License 2.0 (it was MIT up to 2.7.1). The `NOTICE` file names who made it.
- **About in the settings.** The settings end with the version of the plugin and who made it, with a link to [4humans.io](https://4humans.io).

## 2.7.1 (2026-11-27)

A fix for how the legend makes room for the graph's settings.

- **Lighter on the graph.** The legend still gets narrower beside the graph's own settings panel, but the plugin now tells it when the panel opens or closes. Before, a CSS rule kept checking the whole graph view for the panel, which Obsidian's review marks as a possible slowdown. Nothing changes in how the legend looks or works.

## 2.7.0 (2026-11-26)

Folders in the legend, colors you can tell apart, and the global graph's colors in a local graph.

- **Folders.** A third section, under Tags and Properties, lists the folders the notes of the graph lie in, with the number of notes. Click a folder to highlight its notes, or choose **Make a color group** in its menu. Where nearly all notes lie in one folder, its subfolders are listed instead. The section starts folded. New setting **Show folders**, on by default.
- **Similar colors.** The warning sign now also marks a group whose color is hard to tell from another group's, not only groups with exactly the same color. The group's menu then has **Pick a color that stands out**: it gives the group the color that lies furthest from all the others and still shows on the graph's background. **Undo** brings the old color back.
- **Warnings in words.** Right-click a group that has a warning sign: its menu now starts with what the warning means, for example that its color is hard to tell from another group's, with **Pick a color that stands out** right under it.
- **Change color.** The menu of every color group has **Change color**: a color picker with the color's hex code next to it. **Undo** brings the old color back. The hex code is now shown next to every color picker of the plugin.
- **New groups keep their distance.** **Color the graph** and **Make a color group** no longer suggest a color that is hard to tell from one the graph already has.
- **The global graph's colors in a local graph.** A local graph keeps its own color groups, and a new one has none. The legend now offers **Use the global graph's groups** there: one press copies them, **Undo** takes them back, **Not needed** hides the offer. The same is in the header's right-click menu and in the commands. New setting **Color local graphs like the global graph**, off by default, does it by itself for every local graph that opens without groups of its own.
- **For AI agents.** The settings have a new button, **Copy the rule**: it copies the rule that teaches your AI agent to name the color groups it adds, ready to paste into `AGENTS.md` or `CLAUDE.md`. The rule has two new steps. One gives the agent a list of colors to take the first free one from, each as the number `graph.json` stores and as its hex code (the button lists the colors that show on your theme). The other tells it to put a new group above the groups that would take its notes. The new command **Copy legend as text**, also in the header's right-click menu, copies the color groups with their names, queries, colors and note counts, to paste into a chat with an agent or into a note.
- **Room for the graph's settings.** While the graph's own settings panel is open, a legend in the top left corner gets narrower and stands beside it, so the buttons in the legend are not hidden under the panel.

## 2.6.0 (2026-11-25)

Color a new graph in one step, and see which group a node belongs to.

- **Color the graph.** When the graph has no color groups yet, the legend offers to create them. A window suggests groups by folders, by tags or by the values of a property, and opens with the way that colors the most notes. Each suggestion shows its color and how many notes it will color. Switch any of them off or change a color, then press **Color**.
- **Colors you can tell apart.** At most twelve suggestions are switched on at first. No color is given twice, and colors that would not show on the graph's background (dark blue on a dark theme, yellow on a light one) are left out.
- **Also when the graph has groups.** The right-click menu of the legend's header and the command **Color the graph** open the same window. It then suggests groups only for the notes that have no color yet, and adds them after your own groups.
- **Your notes are not changed.** The new groups are ordinary color groups of the graph (settings of the graph view, Groups). **Undo** in the legend removes them. **Not needed** hides the offer.
- **From a node to the legend.** Point at a node on the graph and its row lights up in the legend: its color group, its tag, or **No group**. A row that is out of sight is scrolled into view. New setting **Show the group of the node under the pointer**, on by default. Not on phones.
- **Fixed:** after you undid the first color groups of a graph, the legend offered to bring them back.
- **Fixed:** when Obsidian was closed right after the legend changed the color groups, the next start showed them as removed outside Obsidian.

## 2.5.1 (2026-11-24)

- **Fixed:** the lock file of the development tools did not install with newer npm, so the plugin directory could not review 2.5.0. The plugin itself works exactly as in 2.5.0.

## 2.5.0 (2026-11-24)

See how one group connects to the rest of the vault.

- **Linked notes for one entry.** The entry menu has a new item, **Highlight linked notes**. It highlights the entry and keeps the notes linked to it bright too, for this entry only; the setting for all entries stays as it is. A link mark appears on the row. Choose the item again to turn it off; the entry stays highlighted. When the setting is on for all entries, the item is shown checked and greyed out.

## 2.4.0 (2026-11-23)

Find any word from your notes right on the graph.

- **Search in note text.** The legend's search box now also looks in the text and names of your notes. It searches exactly what you type, like Find in a text editor: letter case does not matter, part of a word is enough.
- **On the graph or everywhere.** A switch under the results chooses where to look: in the notes shown on the graph (the default) or in all notes of the vault. The choice is remembered. The count line always tells how many notes with matches are on the other side.
- **Results in the legend.** A block under the box shows how many matches there are and in how many notes, then the notes with the lines where the text was found. The legend's own rows move down, and the legend gets wider and taller while results are shown.
- **Found notes on the graph.** Notes with matches stay bright, the rest fade. "Show only highlighted" leaves only them.
- **Go to the word.** Click a line to open the note at that place with the found text selected. Arrow keys move through the results, Enter opens.
- **For complex queries**, a button opens the same text in Obsidian's own search.
- New setting **Search in note text**, on by default. Notes are read on your device only; nothing is stored or sent.
- **Notes without a group.** Nodes that no color group colors (grey on the graph) now have their own last row, **No group**, with their count. Point at it or click it to highlight them, or list them from its menu. It is hidden when there are none, and a setting turns it off.
- **Fixed:** the search field showed a second grey frame inside its own.

## 2.3.0 (2026-11-21)

For vaults where an AI agent writes the notes and you read the graph.

- **Changes to graph.json appear at once.** Obsidian reads the graph's settings file only at startup. The plugin now looks at it every two seconds: color groups that an agent, sync or a text editor added, changed or reordered go to the graph without a restart, with a note in the legend and **Undo**. Only the groups are applied; nothing else in the file is touched.
- **Removed groups wait for you.** A group that disappears from the file stays on the graph until you decide. A window lists such groups with their colors and names, each with a switch (on by default): **Keep checked** puts them back into the file, **Remove all** removes them. It opens when a graph is on screen and you are not typing; closing it decides nothing, the legend keeps a **Review** bar, and the window returns at the next start. Groups removed while Obsidian was closed are found at startup. Removing can be undone with the arrow.

- **Names in notes.** A note can now give its color group a short name with the property `graph-legend-name`, next to `graph-legend`. Without it the legend uses the note's title, as before.
- **Rename once, seen everywhere.** When a color group has a describing note, renaming the entry in the legend writes the name into that note (`graph-legend-name`), so you and your AI agent see the same name. Groups without such a note keep the name in the plugin, as before; when a describing note appears later, the name moves into it. If that note is deleted, the name goes back to the plugin. Can be undone with the arrow.
- **Queries matched by meaning.** `graph-legend: "#work"` now finds the group `tag:#Work`: extra spaces, `tag:` or not, letter case of tags and properties, and the order of terms no longer matter.
- **Fixed: tag rename lost the name.** Renaming a tag in all notes now also updates the `graph-legend` property of the notes that describe a group with that tag. Before, the group fell back to its raw query.
- **Unnamed groups stand out.** A color group with no name shows its query in italics, its tooltip says so, and its menu offers "Give it a name".

## 2.2.0 (2026-11-19)

- **Hide empty groups.** A color group with no notes in the graph, for example one whose pages are all filtered out, is no longer listed as a faint row with 0. A new setting, on by default; turn it off to see every color, for example in a local graph. This includes a catch-all group kept last whose notes all go to groups above. Edit mode (with the warning) and search still show empty groups, so they can be found, renamed and moved. The legend picture leaves them out too.
- **Safety copy of the color groups.** The plugin keeps a copy of the global graph's color groups. If they all disappear, for example after "Restore default settings" in the graph's own settings (that button clears every group), the legend shows a bar with "Restore", which puts them back (and can be undone). "Not needed" drops the copy, for when you removed the groups on purpose.
- **Settings at hand.** A gear button in the legend header, next to the pencil, opens the plugin settings. The header's right-click menu has the same item.

## 2.1.2 (2026-11-18)

- Documentation only: added this changelog and a link to it in the README. The plugin itself is unchanged.

## 2.1.1 (2026-11-17)

- Fixed: the legend picture is now drawn with Obsidian's own `createEl` helper, as the plugin guidelines ask. Nothing changes for users.

## 2.1.0 (2026-11-17)

- **Legend anywhere on the graph.** Drag the legend by its title to any place on the graph; a short click on the title still collapses it. The place is kept separately for the global and the local graph and stays inside the graph when the window gets smaller. Right-click the header and choose "Back to the corner" to return it.
- **List or compact.** A new compact style with tight rows, for many groups and small screens. Switch in the settings, in the header's right-click menu or with a command.
- **Legend as a picture.** Copy the color groups as a PNG or save it where the vault keeps attachments, in your theme's colors and without buttons. From the header's right-click menu, the picture button in edit mode or two commands.
- README: how to name a new color group.

## 2.0.1 (2026-11-12)

- Plugin settings now show up in Obsidian's settings search (Obsidian 1.13 and later). Older versions keep the same settings as before.
- Fixes for two code review warnings.
- New CONTRIBUTING.md: how to report a bug, fix a translation or send code.
- Release files are now built and signed by GitHub Actions (artifact attestations), so you can check they were built from this repository.

## 2.0.0 (2026-11-12)

- **Drag to reorder.** Hold an entry and move it within its section. The order of color groups is saved in the graph settings; the order of tags and properties is kept by the plugin.
- **Undo and redo.** Arrows in the legend header (red and green) undo and redo the legend's changes, including tag renames in notes. After a change, a bar under the header offers Undo right where you work.
- **Counts and warnings.** Each color group shows how many nodes it colors, and warns when a group above takes its notes or when two groups share a color.
- **Tags and properties** of the notes in the graph, in two collapsible sections. Any of them can become a color group in one step.
- **Search** in the legend, **show notes** of an entry, **show only highlighted** nodes, **highlight linked notes**.
- **Three-state eye:** shown, highlighted, hidden; several entries can be highlighted at once.
- **Resizable legend**, kept apart for the global and the local graph.
- **Names from notes:** a note with `graph-legend: "<query>"` names an entry and gets "Open page" in its menu.
- **Group color** in the rename dialog; **sets of color groups**; **commands** for the main actions.
- 14 interface languages.

## 1.0.1 (2026-11-12)

- Works the same on every supported Obsidian version (1.8.7 and newer): the "destructive" buttons no longer rely on an API from Obsidian 1.13.
- Lighter CSS: the graph settings panel stays above the legend without the `:has` selector.
- README: support contacts (support@4humans.io) and links to the 4-Humans repository.

## 1.0.0 (2026-11-12)

First release.

- Collapsible legend of the graph's color groups (global and local graph).
- Rename or hide entries, rename a tag across all notes.
- Highlight a group on hover or tap.
- 14 interface languages.
