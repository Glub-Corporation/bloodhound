# Contributing

- Run `tools\hound.cmd check` before every change you send, and the parts of `selftest` that [belong to it](#which-parts-to-run).
- Bloodhound stays small. Prefer what Windows and WebView2 already do, and write it in Blood: JavaScript is only for what
  has to run inside a page.
- Comments say why, not what.
- What you send in is shared under the [license](README.md#license) of Bloodhound.

## Build and test

It needs Blood 0.0.30, LLVM (`scoop install llvm`), and the Windows SDK with the C++ build tools of Visual Studio.

| | |
| --- | --- |
| `tools\hound.cmd run` | the app, with its own data in `target/dev-data` |
| `tools\hound.cmd new-user` | the app as a new user sees it: empty data, welcome and tour |
| `tools\hound.cmd check` | what CI runs: types, linter and unit tests. About 20 seconds |
| `tools\hound.cmd selftest` | the real app end to end, on a hidden desktop. About 4 minutes. `selftest shell keyboard` runs only those parts |
| `tools\hound.cmd package` | the files of a release, in `target/package`. See [docs/RELEASING.md](docs/RELEASING.md) |

- A part of the self-test that fails runs once more, alone. A check that only fails while the PC is busy passes then.
- The self-test leaves what it said and its pictures in `target/selftest`. Look at the pictures too.
- Five more parts are not in a whole run. `pictures` makes the pictures of the public docs and `memory` shows what
  sleeping pages save: both use real sites, so they need the internet. `readme`, `dialogs` and `film` make the
  pictures of the README.
- The exe is its own installer: a copy named `Bloodhound-Setup-…` opens the window of setup, where people choose the
  folder, bring bookmarks over from another browser and add a shortcut. The usual folder is
  `%LOCALAPPDATA%\Programs\Bloodhound`. With `--silent` it asks nothing, and `--dir=<folder>` names another folder. It is
  an app of its own beside other browsers, and keeps its data in `%LOCALAPPDATA%\Bloodhound`. Only the installed copy
  looks for updates, in the releases of this repository.

### Which parts to run

| What changed | What to run after `check` |
| --- | --- |
| One thing: downloads, the reader view, permissions, ad blocking (`blocking`), themes, sleep, setup and updates (`update`), passwords and clearing data (`data`) | the part with its name |
| Keys, focus or a dialog | `keyboard input docs pages` |
| Tiles, navigation, Workspaces or the history | `pages docs motion sleep` |
| Loading, sound, find, or the address of a link under the mouse | `status` |
| The tour, the welcome or bookmarks | `tour bookmarks` |
| The window, monitors, or links from outside | `placing links shell` |
| The wheel, touch, pen or drag and drop | `input data` |
| What everything uses (`app`, `window`, `view`, `layer`, `drive`, `kit`), a new Blood, a large merge, a release | all of it |

### The pictures of the README

They are the real app, on the practice pages of the tour or, in the film, on the made-up sites in `assets/film`, so
nobody's browsing is in them. After a change that can be seen in them:

1. `tools\hound.cmd selftest readme dialogs` writes `readme-*.bmp` and `dialog-*.bmp` in `target/selftest`. Look at
   them. `dialogs` needs the internet, for the block lists that Settings tells about.
2. Make them smaller and save them as WebP in `docs/images`, under the names that are there: 1800 wide for `window`,
   1600 for `history`, the dialogs and the themes, 1000 for the three of `link`. Of `history`, the
   dialogs and the first two of `link` only the part that matters is kept. Without the film, all pictures together stay
   below 2 MB.
3. `tools\hound.cmd selftest film` plays the film at the top with real keys. It leaves about 2 GB of frames in
   `target/selftest/film`, and the two files that tell FFmpeg what to do with them. From the root of the repository:

   ```
   ffmpeg -y -f concat -safe 0 -i target/selftest/film/film.ffconcat -filter_script:v target/selftest/film/film.txt -fps_mode vfr -c:v libwebp_anim -quality 82 -compression_level 6 -loop 0 docs/images/film.webp
   ```

   Watch it to the end: it has to stop where it began, and no new tile may flash white. That happens when the PC is
   busy, so play it again then. A lower quality leaves blocks in the dark parts. Who asks for less motion sees
   `window` in its place.
4. A new theme also needs a `swatch-<id>.svg` with its colors, and its place in the README.

The pictures in `docs/images/site` are frames of the film, for the landing page.

The banner is drawn from the icon, the letters in `assets/fonts` and the colors of the theme Blood.

## Layout

| Folder | What is in it |
| --- | --- |
| `src/windows` | Windows and COM: `win` is every function of Windows that Bloodhound calls, `com` calls the engine, `slot` is made by `tools/slots.blood` |
| `src/app` | The window (`window`), whose turn it is with a data folder (`instance`), who gets each key and mouse event (`app`), pages (`view`, `page`), and one file for each thing around them: downloads, permissions, ad blocking, sleep, the reader view, drag and drop, setup and updates |
| `src/model` | What the user has open and has been to: Workspaces, tiles, history, the Stash, bookmarks, searching them, and how they are saved. Also what the reader view makes of a page (`page_copy`, `readability`, `article`). No Windows, no drawing |
| `src/interface` | What the user sees and what each key does |
| `src/js` | The JavaScript that has to run inside a page. `guest.js` runs in every page, out of the page's reach |
| `src/selftest` | The end-to-end test |
| `assets` | Icon, manifest, the letters of the theme Blood, the tour's practice pages, the sites of the film, the page of the reader view, licenses |
| `tools` | The build and the commands above, in Blood |
| `docs` | `index.html` is the landing page, which GitHub Pages serves from this folder. It loads nothing from elsewhere and counts nobody. `FAQ.md` has the long answers. A change in what Bloodhound sends or keeps belongs in both |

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
  recognize its owner on every site. Only the practice pages of the tour wear it, because they are our own and run no
  scripts. `pond` writes the colors into the page itself, where no other site can read them.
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
