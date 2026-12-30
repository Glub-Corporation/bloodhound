# Bloodhound

A keyboard-first tiling browser for Windows, written in Blood, on the WebView2 engine that Windows updates.

Read `CONTRIBUTING.md` first: it has the commands, the file map and the rules worth keeping. `README.md` is for people
who want to use Bloodhound, and `docs/RELEASING.md` covers releases. The guide to the language is
`%LOCALAPPDATA%\Programs\Blood\share\blood\skill\SKILL.md`.

## Commands

`tools\hound.cmd run | new-user | check | selftest [parts] | package`, from the root of the repository.

- `selftest` takes about 4 minutes, so run it in the background. CI does not run it. After a small change its parts are
  enough: `CONTRIBUTING.md` says which.
- A running copy from `target` locks the exe: close it before building again.
- After changing keys, focus, tiles, navigation or the tour, run those parts and look at the pictures. A check has passed
  before while the picture showed an error page.
- After using a new method of WebView2, run `tools\hound.cmd slots`.

## Rules that are easy to break

- Bloodhound is not built on Electron, a fork of Chromium or Firefox, or a browser extension, and will not be. Keep it small,
  and prefer what Windows and WebView2 already do.
- As much as possible is in Blood. JavaScript is only for what has to run inside a page.
- Always start the app with `--data-dir`, so that a test never opens somebody's real Workspaces.
- Never run a `Bloodhound-Setup-…` file or `--install` on a PC that somebody uses. `selftest update` covers setup in a
  throwaway place.
- Tests must not take the keyboard or mouse, use the clipboard, or write to the real Downloads folder. Never end
  `msedgewebview2.exe` by name: other apps use it.
- The app runs in its own window, not on a web server, so there is nothing for a browser preview to open.
- The names in `src/app/brand.blood` stay as they are, apart from the version: people's Workspaces, Windows and the
  updates are found by them. Published setup files must be called `Bloodhound-Setup-<version>-x64.exe` and have the tag
  `v<version>`.
- `assets/hound.manifest` has to stay in the exe. Without it the exe does not start.
- Release every WebView2 object before the process exits (`window.shut_down`). One released later can leave a hidden
  `bloodhound.exe` running.
- Comments say why, not what.
- Nothing personal goes into the repository: no names, email addresses, paths of a PC, or pictures of real browsing.
- Pushing, merging and publishing a release each need a maintainer's go-ahead.
