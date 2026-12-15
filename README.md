# Universal Knowledge Graph

![Universal Knowledge Graph logo](extension/icons/icon128.png)

**Personal Knowledge Intelligence AI Engine** — created by [BanIKa](https://github.com/Bucuresteanul) · [patoshi.agency](https://patoshi.agency/).

Local-first open-source browser extension. It organizes bookmarks into a virtual taxonomy, searches and imports bookmarks, detects exact duplicates, and offers opt-in, reversible folder-title decoration. Browser-native AI and WebMCP are experimental and depend on browser support; rule-based organization works without them.

## Install
Unpack the distribution ZIP. Open Opera's Extensions page, enable Developer mode, select Load unpacked and select the folder containing manifest.json. The source checkout uses the extension directory. Do not remove your old bookmarks or uninstall an existing instance before exporting backups and undo records.

## Protected import (1.2.0 candidate)
Default mode proposes existing folders by unique longest normalized path suffix (including optional icon prefixes), skips ambiguous/unmatched paths by default and allows selecting a different existing folder or explicitly approving a new child folder for each group. Preview and final confirmation precede any writes. Existing folders are never renamed, moved or deleted by this import mode. Duplicate HTTP(S) URLs are skipped; undo only removes unchanged recorded additions. No semantic guesses are applied silently. The inventory is rechecked before writes, but browser APIs are not transactional; avoid editing or syncing bookmarks during import. Existing smart, profile and original-path modes remain optional.

## Privacy and safety
No telemetry, no background web requests, no private dataset bundled. Bookmark writes (import and optional folder-name symbols) require confirmation; undo is conservative and may report conflicts. The local browser model is optional. WebMCP is off by default and may involve a remote assistant. Read [PRIVACY.md](PRIVACY.md) for precise data flows.

## License
Source code is offered under MPL-2.0; see [LICENSE](LICENSE) and [extension/NOTICE.txt](extension/NOTICE.txt). The license does not grant trademark rights or rights to third-party favicons. Personal data and private GOLD archives are not included. Contributions must be licensable under MPL-2.0.

## Development
Node 20+; no npm dependencies or build step. Run all tests: `for f in tests/*.cjs; do node "$f" || exit; done`. The current release candidate passes synthetic regression; native Opera validation is a separate release gate. See [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md), [BRAND.md](BRAND.md), and [CHANGELOG.md](CHANGELOG.md).

## Feedback
Use Propose improvement inside the extension to review a message before opening GitHub Issues. Do not include personal bookmarks or diagnostics. If the repository is not yet public, this route is available only to authorized users.

### Taxonomy profiles (1.1 candidate)

In **Taxonomy / Nomenclatura**, preview and export the current folder hierarchy, choose a generic 20-category template, or load a private folder-only JSON profile. In Import, explicitly choose the taxonomy profile to route new bookmarks. Custom unmatched paths go to a review folder; the professional template uses local rules and the existing classifier. Light remains the default. Imports create a separate folder and use the existing recovery journal. Profiles do not move existing folders, create empty folders on import, or modify the toolbar. Custom profiles are stored locally without encryption; folder names may contain sensitive information.

Profile format: `{"schema":"kg-taxonomy-profile","version":1,"paths":[["Work"],["Work","Research"]]}`. Paths must contain their parents. Do not commit personal profiles.
