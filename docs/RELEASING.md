# Releasing

Downloads go to `Glub-Corporation/glub-browser-releases`, which is where installed copies look (`src/app/update.blood`).
Builds are unsigned for now, so Windows SmartScreen warns when someone runs the setup file they downloaded. Updates
from inside Glub do not cause that warning.

While `IS_RELEASED` in `src/main.blood` is `false`, the setup file refuses to install. Set it to `true` for a release.

1. Set the version in `package.blood` and `src/app/install.blood`. The build compares them.
2. Run `tools\glub.cmd check` and `tools\glub.cmd selftest`. CI runs only the first.
3. Push. CI builds the release files with `tools\glub.cmd package`, installs and removes the setup file, and keeps the
   files as an artifact of the run.
4. Download that artifact and draft the release with both files:

   ```
   gh release create v<version> Glub-Browser-Setup-<version>-x64.exe SHA256SUMS.txt --repo Glub-Corporation/glub-browser-releases --draft --prerelease --title "Glub Browser <version>" --notes-file notes.md
   ```

   Glub shows the notes in its update dialog as plain text with headings and bullets. Put what changed first.

5. Download the draft's setup file, run it once, then publish the draft.
6. Update the documentation site if the release changes what it says.

## How installed copies find a release

Glub asks GitHub for the list of releases 15 seconds after it starts, then every 4 hours. It takes the highest
version above its own that is published (prereleases count), has the tag `v<version>`, and has a file named
`Glub-Browser-Setup-<version>-x64.exe` for which GitHub gives a SHA-256. It downloads only when the user says so.

- **Publishing is the switch.** From that moment every installed copy offers the release. Deleting the release, or
  making it a draft again, stops that. It does not take the version back from people who already have it: publish
  a higher version for that.
- **The hash comes from GitHub, next to the file.** It catches a damaged download, not someone who can publish
  releases with the account. Signing the files would.
