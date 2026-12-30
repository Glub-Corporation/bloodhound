# Bloodhound

A keyboard-first tiling browser for Windows, written in [Blood](https://github.com/anomalyco/blood).

Pages sit side by side in tiles. Every link you follow stays connected to the page it came from, so you can always see
how you got somewhere and go back. Everything works from the keyboard, and `?` shows the keys for where you are.

Bloodhound is one small program. It draws its own interface on the graphics card, and web pages run in the WebView2 engine that
Windows keeps up to date. It has ad and tracker blocking, a reader view, private mode, Workspaces, a history map, themes
and a tour that shows how it works.

**This is a preview.** It is an app of its own: it installs beside other browsers, keeps its data in
`%LOCALAPPDATA%\Bloodhound`, and updates itself from the releases of this repository.

## Build and test

It needs Blood 0.0.27, LLVM (`scoop install llvm`), and the Windows SDK with the C++ build tools of Visual Studio.

| | |
| --- | --- |
| `tools\hound.cmd run` | the app, with its own data in `target/dev-data` |
| `tools\hound.cmd new-user` | the app as a new user sees it: empty data, welcome and tour |
| `tools\hound.cmd check` | what CI runs: types, linter and unit tests. About 20 seconds |
| `tools\hound.cmd selftest` | the real app end to end, on a hidden desktop. About 10 minutes. `selftest shell keyboard` runs only those parts |
| `tools\hound.cmd package` | the files of a release, in `target/package`. See `docs/RELEASING.md` |

- The self-test leaves what it said and its pictures in `target/selftest`. Look at the pictures too.
- Two more parts use real sites, so they need the internet and are not part of a whole run: `pictures` makes the
  pictures of the public docs, and `memory` shows what sleeping pages save.
- The exe is its own installer: a copy named `Bloodhound-Setup-…` opens the window of setup, where people choose the
  folder, bring bookmarks over from another browser and add a shortcut. The usual folder is
  `%LOCALAPPDATA%\Programs\Bloodhound`. With `--silent` it asks nothing, and `--dir=<folder>` names another folder. Only
  the installed copy looks for updates.

## Layout

| Folder | What is in it |
| --- | --- |
| `src/windows` | Windows and COM: `win` is every function of Windows that Bloodhound calls, `com` calls the engine, `slot` is made by `tools/slots.blood` |
| `src/app` | The window (`window`), who gets each key and mouse event (`app`), pages (`view`, `page`), and one file for each thing around them: downloads, permissions, ad blocking, sleep, the reader view, drag and drop, setup and updates |
| `src/model` | What the user has open and has been to: Workspaces, tiles, history, the Stash, bookmarks, searching them, and how they are saved. No Windows, no drawing |
| `src/interface` | What the user sees and what each key does |
| `src/js` | The JavaScript that has to run inside a page. `guest.js` runs in every page, out of the page's reach |
| `src/selftest` | The end-to-end test |
| `assets` | Icon, manifest, the letters of the theme Blood, the tour's practice pages, the page of the reader view, licenses |
| `tools` | The build and the commands above, in Blood |

In `src/interface`:

- `face` is everything the interface knows (`State`) and everything that can happen to it (`Msg`).
- `desk*` decide what a message or a key does. They touch nothing outside, so the unit tests play whole sessions.
- `*_panel` draw one dialog each, and `dialog_keys` gives all of them the same keys.
- `kit*` are the components: buttons, fields, lists, dialogs, key caps. Build panels from these.
- `ask` is what the interface wants done (`Ask`) and what it hears (`Heard`). `drive` carries it out.
- `layer` draws everything into one see-through surface above the pages.

## Rules worth keeping

**Pages**

- **Never cancel a navigation to reopen it elsewhere.** The first request has already been sent, and a POST comes back
  as a GET. `guest.js` points the link at a new window instead, and Bloodhound adopts that window.
- **Pages get no channel to Bloodhound.** They cannot post messages to it. Bloodhound asks them.
- **The reader view gets its article as plain data**, on a surface with scripts off.
- **A site never learns the theme.** What Bloodhound draws inside a page keeps its own colors: a homemade theme would
  recognize its owner on every site.
- **Hide a page and wait before closing it.** The engine crashes when the page is asking to save a password, or was
  only just made.
- **Ask before a page sleeps.** The engine would silence music and freeze a call. `sleep` knows what keeps a page awake.
- **While tiles move, only the picture of a page does.** Laying a page out takes many frames. It gets the size it will
  end up with, and `view.place_scaled` moves, cuts and scales its picture until the tile is there.
- **Never enable remote debugging in a release**, and do not disguise the engine's identity.

**The rest of the world**

- **Addresses from outside are hostile.** Whoever starts Bloodhound chooses the text, and any program can send the running
  copy a message. `open` checks both.
- **An update is only used when its size and SHA-256 match the release.** The new exe replaces the old one right after
  the download, by renaming it, so nothing has to happen while Bloodhound closes or Windows shuts down.
- **Somebody may go back to an older version.** So it has to be able to read every file this one writes.

**In the code**

- **Never call out from inside `hound.peek` or `hound.edit`.** They hold the state, and the engine can call back.
- **Colors, letters and corners come from the theme**, as `s.look`, `kit.font` and `s.look.round`. There are nineteen
  themes, and people make their own. A fixed color looks fine in one and disappears in a light one. Blood, the usual
  one, also has letters of its own, nearly square corners and strokes of ink, after the site of the language.
- **Only what the filter engine understands stops a request.** It leaves out rules it does not know, and regular
  expressions.
- **The build changes Blood's renderer in two places.** `tools/hound.blood` says where and why. Check both when
  Blood gets a new version.

## Not built yet

More than one window, sync, page translation, clearing the data of one site, and other systems than Windows.

## Contributing

- Run `tools\hound.cmd check` before every change you send, and `selftest` after changing keys, focus, tiles, navigation
  or the tour.
- Bloodhound stays small. Prefer what Windows and WebView2 already do, and write it in Blood: JavaScript is only for what has
  to run inside a page.
- Comments say why, not what.
- What you send in is shared under the license below.

## License

Copyright (C) 2026 Glub Corporation

Bloodhound is free software: you can use, change and share it under the terms of version 3 of the GNU General Public License,
which is in `LICENSE`. It comes without any warranty. Whoever shares a changed version has to share its source under the
same terms.

The license is for the code. It gives no right to the name Bloodhound or its icon: please give a changed version that you share
a name and an icon of its own. The names are all in `src/app/brand.blood`, and with others there, both can be installed.

What Bloodhound uses from others, and under which terms, is in `assets/licenses`, and in Bloodhound under Settings, Licenses.
