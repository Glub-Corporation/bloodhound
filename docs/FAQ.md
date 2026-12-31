# Questions and answers

What people ask before they install a browser from somebody they do not know. Checked against the code of Bloodhound
0.1.0 and the pages linked here on 31 December 2026.

**Can I trust it?** [Windows warns me](#windows-warns-me-about-the-setup-file-why) · [Is the file
yours?](#how-do-i-know-the-file-is-the-one-you-built) · [What is sent, and to
whom?](#what-does-bloodhound-send-and-to-whom) · [What stays on my PC?](#what-does-it-keep-on-my-pc)

**Why this one?** [Why WebView2?](#why-webview2) · [Is it Edge with a new face?](#is-it-edge-with-a-new-face) ·
[qutebrowser?](#how-does-it-differ-from-qutebrowser) · [Vimium?](#why-not-chrome-or-firefox-with-vimium) ·
[Arc?](#i-used-arc-is-this-for-me)

**Living with it** [Extensions?](#does-it-have-extensions) · [Other systems?](#will-it-come-to-mac-or-linux) · [Is it
finished?](#is-it-ready-for-every-day) · [How do I remove it?](#how-do-i-remove-it)

## Can I trust it?

### Windows warns me about the setup file. Why?

The file is not signed yet. For an unsigned file, Microsoft Defender SmartScreen goes by how often that exact file has
been downloaded, and it [starts from zero with every
version](https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation). So "Windows protected your
PC" means "Windows does not know this file". It does not mean that something bad was found in it, and it is no proof
that nothing is.

If you decide to go on: **More info**, then **Run anyway**. Your browser may ask about the download first, for the same
reason.

- **There is no Run anyway?** Then a rule of your company or, on Windows 11, Smart App Control blocks unsigned files. Do
  not turn that off for Bloodhound: wait for a signed version.
- **Updates** that Bloodhound downloads itself do not show the warning.

### How do I know the file is the one you built?

GitHub builds it, not somebody's PC. The [recipe](../.github/workflows/ci.yml) and the [log of every
build](https://github.com/Glub-Corporation/bloodhound/actions), as long as GitHub keeps it, are public, and the file of version 0.1.0 is, byte for
byte, what [its build](https://github.com/Glub-Corporation/bloodhound/actions/runs/52861928030) made. To check your
download, run this in PowerShell, in the folder it is in:

```
Get-FileHash .\Bloodhound-Setup-0.1.0-x64.exe
```

The result has to be the one in `SHA256SUMS.txt`, next to the file in [the
release](https://github.com/Glub-Corporation/bloodhound/releases). That tells you the download is whole and is the file
we published. Whether to trust us is still your decision: the source is all here, and you can build it yourself.

### What does Bloodhound send, and to whom?

Bloodhound has no account, no server of its own, no telemetry and no advertising. We do not learn that you use it: GitHub
only shows us how often a file was downloaded. There are three things that Bloodhound asks for by itself:

| To | What | When |
| --- | --- | --- |
| GitHub | Is there a newer version? | After the start, and every 4 hours |
| EasyList (`easylist.to`) | The lists of ads and trackers | When they are 4 days old. Not while ad blocking is off |
| Microsoft | The web engine, if your PC does not have it | Once, in setup |

As with any download, they see your internet address, and that Bloodhound asks and which version it is. None of these
has anything in it about the pages you visit.

**The web engine is Microsoft's, and it does send things to Microsoft.** We would rather say so here than have you find
out:

- **SmartScreen** checks sites and downloads, and sends information about them to Microsoft. Bloodhound leaves it on,
  because it is what warns you about fake sites.
- **Diagnostic data** follows the setting of Windows, under Privacy & security, Diagnostics & feedback. With optional
  data on, Microsoft says it [can include the sites you
  visit](https://learn.microsoft.com/legal/microsoft-edge/privacy#webview2). Some required data is [sent either
  way](https://learn.microsoft.com/microsoft-edge/webview2/concepts/data-privacy).
- **Crashes** of the engine send a report to Microsoft.

**Your search engine** gets what you search for. That is Google until you choose another one in Settings: DuckDuckGo,
Bing, Brave Search, Startpage, Ecosia, or any address of your own. Suggestions while you type come only from your PC.

### What does it keep on my PC?

Everything is in `%LOCALAPPDATA%\Bloodhound`: Workspaces, history with small pictures of the pages, settings, and in
`engine` the cookies and files of the sites. Nothing is copied to a cloud. The history is a plain file, so whoever can
use your Windows account can read it, as with most browsers.

- **Passwords** are not saved until you turn that on. Then the engine keeps them, encrypted for your Windows account.
- **Private mode** forgets visits and sign-ins when you leave it. Files you downloaded stay. It does not hide you from
  sites or from your network.
- **Camera, microphone, location** and the like are asked about first. You can change your answer.

## Why this one?

### Why WebView2?

A browser is only as safe as its engine, and an engine needs fixes all the time. WebView2 is the engine of Microsoft
Edge, built on Chromium, as a part of Windows:

- **Microsoft updates it**, with the [same fixes as
  Edge](https://learn.microsoft.com/microsoft-edge/webview2/concepts/distribution#the-evergreen-runtime-distribution-mode).
  You do not wait for us. Bloodhound uses a new one from its next start, so close it now and then.
- **Sites work** as they do in Edge and Chrome.
- **It is small.** The engine is on Windows 11 already, and on most PCs with Windows 10. The setup file is 7 MB.

It has a price. Bloodhound only runs on Windows, the engine [talks to
Microsoft](#what-does-bloodhound-send-and-to-whom), and sites cannot [send push
messages](https://learn.microsoft.com/microsoft-edge/webview2/concepts/browser-features#web-platform-features) while
they are closed.

### Is it Edge with a new face?

The part that draws web pages is the same. All the rest is Bloodhound's own, and written in Blood: the tiles, the keys,
the history map, Workspaces, ad blocking, downloads and settings. There is no Microsoft account, sync, Copilot or news
page, and your Edge stays as it is.

### How does it differ from qutebrowser?

[qutebrowser](https://qutebrowser.org) has worked from the keyboard for more than ten years, and Bloodhound is new. Both
put letters on links, block ads and are free software under the GPL.

| | Bloodhound 0.1.0 | qutebrowser 3.7 |
| --- | --- | --- |
| Pages | Tiles beside each other in one window | Tabs and windows. Splits are [a wish so far](https://github.com/qutebrowser/qutebrowser/issues/1716) |
| Opening a link | You choose the side: left, down, up or right | In the same tab, a new tab or a new window |
| History | A map of which page led to which | A list |
| To begin | A tour, and the keys for where you are | A cheat sheet, commands, and very good documentation |
| Make it yours | Settings and themes. The keys are fixed | Nearly everything: keys, `config.py`, scripts |
| Engine | WebView2, updated by Microsoft | QtWebEngine, updated with qutebrowser on Windows |
| Video in H.264 on Windows | Yes | [Not in the ready-made download](https://github.com/qutebrowser/qutebrowser/blob/main/doc/install.asciidoc#on-windows) |
| Systems | Windows | Linux, Windows and macOS |

**Take qutebrowser** if you want to change your keys, write scripts, use Linux or a Mac, or want a browser that [sends
nothing by itself](https://github.com/qutebrowser/qutebrowser/blob/main/doc/faq.asciidoc#privacy). **Take Bloodhound**
if you read several pages at once on Windows, want to see how you got to them, and do not want to configure anything
first.

### Why not Chrome or Firefox with Vimium?

Vimium is good, and if tabs suit you, stay with it. An extension only works inside pages, though: it cannot put pages in
tiles, and it stops on pages where extensions may not run. In Bloodhound the keys work everywhere, because they belong
to the browser.

### I used Arc. Is this for me?

Arc [is no longer available](https://arc.net) since December 2026, and its makers send people to Dia. Bloodhound is not
a copy of either. What you may know again, and what you will miss:

| In Arc | In Bloodhound |
| --- | --- |
| Split View | How everything works: each page is a tile |
| Spaces | Workspaces |
| Sidebar with pinned tabs | None. `Shift+T` finds any open page, the Stash keeps what you want later, and there are bookmarks |
| Account and sync | None |
| Extensions | None |
| Mac and iPhone | None. Windows only |

Setup does not read Arc's data. It brings bookmarks over from Chrome, Edge, Brave, Vivaldi and Firefox, and Bloodhound
can read a file of bookmarks that another browser saved.

## Living with it

### Does it have extensions?

No. Ad blocking, a reader view and link letters are built in. A password manager works only if it has an app of its own
that does not need an extension.

### Will it come to Mac or Linux?

Not soon. It is built on parts of Windows, so do not wait for it.

### Is it ready for every day?

It is a preview. [These things](../README.md#not-built-yet) are not built yet: more than one window, sync, page
translation and clearing the data of one site. It installs beside your other browser, so you can try it without giving
anything up. If something breaks, [tell us](https://github.com/Glub-Corporation/bloodhound/issues).

### How do I remove it?

Like any app, in the settings of Windows. Your Workspaces and history stay for another time, unless you tick the box to
delete them too.

### Who makes it, and what does it cost?

Glub Corporation makes it, and it costs nothing. It is free software under the [GPL, version 3](../LICENSE): read it,
change it, share it.
