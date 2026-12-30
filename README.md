<h1 align="center"><img src="docs/images/banner.webp" width="100%" alt="Bloodhound, a keyboard-first tiling browser for Windows"></h1>

<p align="center">
  <b>No tab strip. Open a link beside the page it came from, and keep both in view.</b><br>
  Written in <a href="https://github.com/anomalyco/blood">Blood</a>, on the WebView2 engine that Windows keeps up to date.
</p>

<p align="center">
  <a href="#get-it">Get it</a> ·
  <a href="#keys">Keys</a> ·
  <a href="#themes">Themes</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<img src="docs/images/window.webp" width="100%" alt="The window of Bloodhound: a page on the left, a second page on the right, and below that an empty tile that asks &quot;Where to?&quot;">

> [!NOTE]
> **This is a preview.** It is for Windows only, and [some things are not built yet](#not-built-yet).

## One link, three keys

| <kbd>f</kbd> puts letters on the links | <kbd>a</kbd> picks one | <kbd>l</kbd> opens it on the right |
| --- | --- | --- |
| ![A page with a red letter on each link](docs/images/link-1-letters.webp) | ![The same page, and a bar that asks on which side the link should open](docs/images/link-2-side.webp) | ![The new page beside the first one](docs/images/link-3-beside.webp) |

Wherever Bloodhound asks for a side, <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> are left, down, up and right.
The mouse works too.

## What it does

- **Shows how you got there.** The history is a map: every page stays connected to the one it came from, also after you
  close it.
- **Keeps things apart.** Each Workspace has its own pages. What you want later goes into the Stash.
- **Blocks ads and trackers**, with EasyList and EasyPrivacy. <kbd>Shift</kbd>+<kbd>B</kbd> allows them on one site.
- **Leaves only the article** in the reader view.
- **Forgets** your visits and sign-ins when you leave private mode. Files you downloaded stay.
- **Lets hidden pages sleep** after 10 minutes. Music, calls and downloads go on.
- **Brings your bookmarks** from Chrome, Edge, Brave and Vivaldi, or from a file that Firefox saves.

<img src="docs/images/history.webp" width="100%" alt="The history as a map: a line goes from Moss Pond to The heron, and from there to The koi and The frog">

## Get it

Bloodhound has a setup program, but there is no release to download yet. Until the first one you build the setup file
yourself, on 64-bit Windows:

1. Install [Blood 0.0.28](https://github.com/anomalyco/blood/blob/v0.0.28/docs/windows-bootstrap.md), LLVM
   (`scoop install llvm`), and the C++ build tools of Visual Studio with the Windows SDK.
2. Build it:

   ```
   git clone https://github.com/Glub-Corporation/bloodhound
   cd bloodhound
   tools\hound.cmd package
   ```

3. Open the `Bloodhound-Setup-…` file in `target\package`.

Setup lets you choose the folder, bring bookmarks over from another browser and add a shortcut to the desktop. It does not
need an administrator. Your other browsers stay as they are, and a short tour shows how Bloodhound works.

Once there are releases, the installed Bloodhound tells you about a new version and downloads it when you say so. You
remove it like any other app, in the settings of Windows. Your Workspaces and history stay unless you choose to delete
them too.

To try it without installing, use `tools\hound.cmd run` instead of `package`. That copy keeps its data in `target\dev-data`
and does not look for updates.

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

Nineteen are built in. You can also make your own, and share it as one line of text. Sites keep their own colors, so none
learns which theme you use. The pages in these pictures are those of the tour, which do follow it. Pick one to see it:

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

In Bloodhound they are under <kbd>Ctrl</kbd>+<kbd>,</kbd>, Open themes.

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
