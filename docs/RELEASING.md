# Releasing

Releases are published in this repository, which is where installed copies look. They can only see them while the
repository is public. Builds are unsigned for now, so Windows SmartScreen warns when someone runs the setup file they
downloaded. Updates from inside Bloodhound do not cause that warning. The day they are signed, change what `README.md`,
`docs/FAQ.md` and `docs/index.html` say about it.

1. Set the version in `package.blood` and `src/app/brand.blood`. The build compares them.
   `docs/FAQ.md` and `docs/index.html` name the version too. Read them again: what they say about privacy has to be true
   of this version.
2. Run `tools\hound.cmd check` and `tools\hound.cmd selftest`. CI runs only the first.
3. Push. CI builds the release files with `tools\hound.cmd package`, installs and removes the setup file, and keeps the
   files as an artifact of the run.
4. Download that artifact and draft the release with both files:

   ```
   gh release create v<version> Bloodhound-Setup-<version>-x64.exe SHA256SUMS.txt --repo Glub-Corporation/bloodhound --draft --prerelease --title "Bloodhound <version>" --notes-file notes.md
   ```

   Bloodhound shows the notes in its update dialog as plain text with headings and bullets. Put what changed first.

5. Download the draft's setup file, run it once, then publish the draft.

## How installed copies find a release

Bloodhound asks GitHub for the list of releases 15 seconds after it starts, then every 4 hours. It takes the highest
version above its own that is published (prereleases count), has the tag `v<version>`, and has a file named
`Bloodhound-Setup-<version>-x64.exe` for which GitHub gives a SHA-256. It downloads only when the user says so.

- **Publishing is the switch.** From that moment every installed copy offers the release. Deleting the release, or
  making it a draft again, stops that. It does not take the version back from people who already have it: publish
  a higher version for that.
- **The hash comes from GitHub, next to the file.** It catches a damaged download, not someone who can publish
  releases with the account. Signing the files would.
