<h1 align="center"><img src="docs/images/banner.webp" width="100%" alt="Bloodhound, a keyboard-first tiling browser for Windows"></h1>

<p align="center">
  <b>No tab strip. Open a link beside the page it came from, and keep both in view.</b><br>
  Written in <a href="https://github.com/anomalyco/blood">Blood</a>, on the WebView2 engine that Windows keeps up to date.
</p>

<p align="center">
  <a href="#get-it">Get it</a> ·
  <a href="#keys">Keys</a> ·
  <a href="#themes">Themes</a> ·
  <a href="docs/FAQ.md">Questions</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/window.webp">
  <img src="docs/images/film.webp" width="100%" alt="Bloodhound at work, with the keys below the window: links open to the right and below until four pages share it, Shift+W shows them all at once, they close again, and Shift+H shows the history as a map of how each page was reached">
</picture>

> [!NOTE]
> **This is a preview.** It is for Windows only, and [some things are not built yet](#not-built-yet).

## One link, three keys

| <kbd>f</kbd> puts letters on the links | <kbd>a</kbd> picks one | <kbd>l</kbd> opens it on the right |
| --- | --- | --- |
| ![A page with a red letter on each link](docs/images/link-1-letters.webp) | ![The same page, and a bar that asks on which side the link should open](docs/images/link-2-side.webp) | ![The new page beside the first one](docs/images/link-3-beside.webp) |

Wherever Bloodhound asks for a side, <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> are left, down, up and right.
The mouse works too.

## What it does

### See how you got there

<img src="docs/images/history.webp" width="100%" alt="The history as a map: a line goes from Moss Pond to The heron, and from there to The koi and The frog">

The history is a map. Every page stays connected to the one it came from, also after you close it.
<kbd>Shift</kbd>+<kbd>H</kbd> opens it.

### See everything at once

<img src="docs/images/dialog-overview.webp" width="100%" alt="Window Overview: three tiles made smaller, and the keys for them below">

<kbd>Shift</kbd>+<kbd>W</kbd> steps back from the page, so that you see all its tiles. From here you move them, close
them or put them away.

### Keep things apart

<img src="docs/images/dialog-workspaces.webp" width="100%" alt="Two Workspaces beside each other, Pond life and Reading, and the Stash with one page in it">

<kbd>Shift</kbd>+<kbd>W</kbd> once more shows your Workspaces. Each has its own pages. What you want later goes into the
Stash, on the left.

### Find any open page

<img src="docs/images/dialog-control.webp" width="100%" alt="Open page control: the open pages of two Workspaces and one page in the Stash, each with a letter">

<kbd>Shift</kbd>+<kbd>T</kbd> lists the pages of all Workspaces and the Stash. Press the letter of one, then
<kbd>Enter</kbd>.

### Search where you have been

<img src="docs/images/dialog-finder.webp" width="100%" alt="Search history: two pages for the letters he, each with the pages that led to it">

<kbd>Shift</kbd>+<kbd>W</kbd>, then <kbd>/</kbd> searches your history. Each page comes with the way that led you to it.

### Follow your downloads

<img src="docs/images/dialog-downloads.webp" width="100%" alt="Downloads: one file is at 40%, and one is done">

<kbd>Shift</kbd>+<kbd>D</kbd> shows what is on its way. You can pause it, open it, or go back to the page it came from.

### Decide what a site may use

<img src="docs/images/dialog-site.webp" width="100%" alt="Site Controls: camera, microphone, location and more, each set to Ask">

Camera, microphone, location: Bloodhound asks first, and you can change your answer. <kbd>Shift</kbd>+<kbd>W</kbd>, then
<kbd>i</kbd>.

### Bring your bookmarks

<img src="docs/images/dialog-bookmarks.webp" width="100%" alt="Bookmarks from Chrome: a list of folders to bring over, one of them as a Workspace">

They come from Chrome, Edge, Brave and Vivaldi, or from a file that Firefox saves. You choose the folders, and no page
loads until you open it.

### Change how it works

<img src="docs/images/dialog-settings.webp" width="100%" alt="Settings: the theme, sleeping pages and ad blocking">

<kbd>Ctrl</kbd>+<kbd>,</kbd> opens Settings: themes, ad blocking, passwords, the search engine, and clearing
your data.

### Look up a key

<img src="docs/images/dialog-help.webp" width="100%" alt="Browser controls: all keys, in groups">

<kbd>Ctrl</kbd>+<kbd>/</kbd> shows the keys for where you are. Nobody has to know them all.

### Learn it by doing

<img src="docs/images/dialog-welcome.webp" width="100%" alt="The welcome: Pages sit side by side here. Show me around, skip, or just the key list">

A short tour starts with Bloodhound the first time. You can skip it, and take it later from the list of keys.

### And also

- **Blocks ads and trackers**, with EasyList and EasyPrivacy. <kbd>Shift</kbd>+<kbd>B</kbd> allows them on one site.
- **Leaves only the article** in the reader view.
- **Forgets** your visits and sign-ins when you leave private mode. Files you downloaded stay.
- **Lets hidden pages sleep** after 10 minutes. Music, calls and downloads go on.

## Get it

For 64-bit Windows:

1. Download `Bloodhound-Setup-…-x64.exe` from [the newest release](https://github.com/Glub-Corporation/bloodhound/releases).
2. Open it. The file is not signed yet, so Windows says that it does not know it. **More info** and then **Run anyway**
   open it all the same. [Why that is, and how to check the file](docs/FAQ.md#windows-warns-me-about-the-setup-file-why).

Setup lets you choose the folder, bring bookmarks over from another browser and add a shortcut to the desktop. It does not
need an administrator. Your other browsers stay as they are, and a short tour shows how Bloodhound works.

Bloodhound tells you about a new version and downloads it when you say so. You remove it like any other app, in the
settings of Windows. Your Workspaces and history stay unless you choose to delete them too.

### Before you trust it

- **What it sends:** Bloodhound has no account, no telemetry and no server of its own. It asks GitHub for new versions and
  EasyList for its block lists. The web engine is Microsoft's, and does send things to Microsoft.
  [Everything, and to whom](docs/FAQ.md#what-does-bloodhound-send-and-to-whom).
- **Where the file comes from:** GitHub builds it from this source, in public.
  [How to check yours](docs/FAQ.md#how-do-i-know-the-file-is-the-one-you-built).
- **Why WebView2:** Microsoft keeps the engine safe, so you do not wait for us. The price is that it only runs on Windows.
  [More](docs/FAQ.md#why-webview2).
- **Instead of what:** how it compares with [qutebrowser](docs/FAQ.md#how-does-it-differ-from-qutebrowser),
  [Vimium](docs/FAQ.md#why-not-chrome-or-firefox-with-vimium) and [Arc](docs/FAQ.md#i-used-arc-is-this-for-me).

### Build it yourself

1. Install [Blood 0.0.28](https://github.com/anomalyco/blood/blob/v0.0.28/docs/windows-bootstrap.md), LLVM
   (`scoop install llvm`), and the C++ build tools of Visual Studio with the Windows SDK.
2. Get the source, and try it without installing:

   ```
   git clone https://github.com/Glub-Corporation/bloodhound
   cd bloodhound
   tools\hound.cmd run
   ```

That copy keeps its data in `target\dev-data` and does not look for updates. `tools\hound.cmd package` makes the setup
file, in `target\package`.

## Keys

Bloodhound shows the keys for where you are with <kbd>Ctrl</kbd>+<kbd>/</kbd>. These cover most days:

| Keys | What they do |
| --- | --- |
| <kbd>f</kbd> | Open a link: its letters, then a side, or <kbd>Enter</kbd> for the same tile |
| <kbd>i</kbd> | Press a button or go to a field |
| <kbd>o</kbd> | Search or type an address in this tile |
| <kbd>t</kbd>, then <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> | A new tile on that side |
| <kbd>Alt</kbd>+<kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> | Go to the tile on that side |
| <kbd>Alt</kbd>+<kbd>W</kbd> | Close the tile. <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> brings it back |
| <kbd>Shift</kbd>+<kbd>T</kbd> | Find any open page |
| <kbd>Shift</kbd>+<kbd>W</kbd> | See all tiles, and once more for all Workspaces |
| <kbd>Shift</kbd>+<kbd>H</kbd> | The history map |
| <kbd>Shift</kbd>+<kbd>R</kbd> | Reader view |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd> | Private mode |

While you type in a page, letters are letters. <kbd>Esc</kbd> makes them commands again.

## Themes

<img src="docs/images/dialog-themes.webp" width="100%" alt="Themes: a small picture of each one, and below them Make your own, Copy to share and a field for a shared theme">

Nineteen are built in. You can also make your own, and share it as one line of text. Sites keep their own colors, so none
learns which theme you use. The pages in these pictures are those of the tour, which do follow it. Themes are in Settings,
under Open themes. Pick one here to see it:

**Dark**

<details name="theme" open>
<summary><picture><img src="docs/images/swatch-blood.svg" height="20" alt=""></picture> <b>Blood</b>, the one it starts with</summary>
<img src="docs/images/theme-blood.webp" width="100%" alt="Bloodhound in the theme Blood: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-glub.svg" height="20" alt=""></picture> Glub</summary>
<img src="docs/images/theme-glub.webp" width="100%" alt="Bloodhound in the theme Glub: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-catppuccin-mocha.svg" height="20" alt=""></picture> Catppuccin Mocha</summary>
<img src="docs/images/theme-catppuccin-mocha.webp" width="100%" alt="Bloodhound in the theme Catppuccin Mocha: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-dracula.svg" height="20" alt=""></picture> Dracula</summary>
<img src="docs/images/theme-dracula.webp" width="100%" alt="Bloodhound in the theme Dracula: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-everforest.svg" height="20" alt=""></picture> Everforest</summary>
<img src="docs/images/theme-everforest.webp" width="100%" alt="Bloodhound in the theme Everforest: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-github-dark.svg" height="20" alt=""></picture> GitHub Dark</summary>
<img src="docs/images/theme-github-dark.webp" width="100%" alt="Bloodhound in the theme GitHub Dark: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-gruvbox-dark.svg" height="20" alt=""></picture> Gruvbox Dark</summary>
<img src="docs/images/theme-gruvbox-dark.webp" width="100%" alt="Bloodhound in the theme Gruvbox Dark: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-kanagawa.svg" height="20" alt=""></picture> Kanagawa</summary>
<img src="docs/images/theme-kanagawa.webp" width="100%" alt="Bloodhound in the theme Kanagawa: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-one-dark.svg" height="20" alt=""></picture> One Dark</summary>
<img src="docs/images/theme-one-dark.webp" width="100%" alt="Bloodhound in the theme One Dark: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-rose-pine.svg" height="20" alt=""></picture> Rosé Pine</summary>
<img src="docs/images/theme-rose-pine.webp" width="100%" alt="Bloodhound in the theme Rosé Pine: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-solarized-dark.svg" height="20" alt=""></picture> Solarized Dark</summary>
<img src="docs/images/theme-solarized-dark.webp" width="100%" alt="Bloodhound in the theme Solarized Dark: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-tokyo-night.svg" height="20" alt=""></picture> Tokyo Night</summary>
<img src="docs/images/theme-tokyo-night.webp" width="100%" alt="Bloodhound in the theme Tokyo Night: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-contrast-dark.svg" height="20" alt=""></picture> High Contrast Dark</summary>
<img src="docs/images/theme-contrast-dark.webp" width="100%" alt="Bloodhound in the theme High Contrast Dark: two pages and an empty tile, with the keys below them">
</details>

**Light**

<details name="theme">
<summary><picture><img src="docs/images/swatch-glub-light.svg" height="20" alt=""></picture> Glub Light</summary>
<img src="docs/images/theme-glub-light.webp" width="100%" alt="Bloodhound in the theme Glub Light: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-catppuccin-latte.svg" height="20" alt=""></picture> Catppuccin Latte</summary>
<img src="docs/images/theme-catppuccin-latte.webp" width="100%" alt="Bloodhound in the theme Catppuccin Latte: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-github-light.svg" height="20" alt=""></picture> GitHub Light</summary>
<img src="docs/images/theme-github-light.webp" width="100%" alt="Bloodhound in the theme GitHub Light: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-gruvbox-light.svg" height="20" alt=""></picture> Gruvbox Light</summary>
<img src="docs/images/theme-gruvbox-light.webp" width="100%" alt="Bloodhound in the theme Gruvbox Light: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-rose-pine-dawn.svg" height="20" alt=""></picture> Rosé Pine Dawn</summary>
<img src="docs/images/theme-rose-pine-dawn.webp" width="100%" alt="Bloodhound in the theme Rosé Pine Dawn: two pages and an empty tile, with the keys below them">
</details>

<details name="theme">
<summary><picture><img src="docs/images/swatch-solarized-light.svg" height="20" alt=""></picture> Solarized Light</summary>
<img src="docs/images/theme-solarized-light.webp" width="100%" alt="Bloodhound in the theme Solarized Light: two pages and an empty tile, with the keys below them">
</details>

## Not built yet

More than one window, sync, page translation, clearing the data of one site, and other systems than Windows.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) says how to build and test Bloodhound, where things are, and which rules are worth
keeping. Run `tools\hound.cmd check` before every change you send.

## License

Copyright (C) 2026 Glub Corporation

Bloodhound is free software: you can use, change and share it under the terms of version 3 of the GNU General Public License,
which is in `LICENSE`. It comes without any warranty. Whoever shares a changed version has to share its source under the
same terms.

The license is for the code. It gives no right to the name Bloodhound or its icon: please give a changed version that you share
a name and an icon of its own. The names are all in `src/app/brand.blood`, and with others there, both can be installed.

What Bloodhound uses from others, and under which terms, is in `assets/licenses`, and in Bloodhound under Settings, Licenses.
