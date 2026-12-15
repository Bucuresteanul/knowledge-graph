# Universal Knowledge Graph — multi-browser publication
One canonical engine. Independent packaging and review gates. No accounts, payments, telemetry, private bookmarks or host permissions are added by the build.

## Candidate 1.2.0
- Chrome and Edge: generated Manifest V3 ZIPs with standard service worker, action, bookmarks, explicit active-page summary, and local favicon permission. The four GOLD engines and license/mark are unchanged. Browser-native AI and WebMCP are capability-dependent experiments, not guaranteed compatibility; the base rule-based search/classification remains.
- Brave and Vivaldi: candidate reuse of Chrome package, subject to actual browser tests. Do not claim compatibility solely because they share Chromium.
- Opera: existing 1.0.0 draft unchanged. Resolve its validator warnings separately before moderation. Do not add blanket permissions to resolve static URL warnings.
- Firefox desktop: unsigned local-only package built, with event-page background script, promise APIs, generic resource icons, signing ID and data collection declaration. Native AI and WebMCP are disabled.
- Safari: evaluate API parity (especially native bookmarks), packaging with App Store Connect or Xcode, Apple review and membership before build. No Safari binary yet.

## Protected import
The same add-only importer is used across the four packages. It proposes existing folders using deterministic path matches, skips ambiguous or unmatched folders unless the user chooses a destination, and requires explicit approval for each new folder. Journal-based recovery is available; native browser testing remains mandatory.

## Build
Python 3 standard library only: run `python3 tools/build-chromium.py chrome KG-CHROME-1.2.0-RC.zip` or `python3 tools/build-chromium.py edge KG-EDGE-1.2.0-RC.zip`. Unzip; select folder containing manifest.json in the browser developer extensions screen. These are local test candidates, not signed or store-published.

## Gate before store submission
Use a disposable browser profile with synthetic demonstration data; verify first install, counts, folders, duplicate search, explicit import, preview, undo, folder name changes and reversal, all three languages, favicon behavior, feedback preview, native AI detection and absent-API fallback. Test zero external requests before user navigation, run store validator, capture genuine screenshot, review privacy and permissions. Do not erase existing bookmarks or install over a production profile without verified export. Native AI support and local model behavior must be independently verified for every browser; no cloud fallback.

## Marketplaces
Edge Add-ons has free developer enrollment; Chrome Web Store requires one-time developer registration fee; Firefox AMO requires signing and its data consent declaration; Safari App Store requires Apple Developer Program membership for distribution. No registration, new agreement, upload or spending authorized by this build.

## Independent publication tracks (15 December 2026)

Opera is not a dependency for any other publication track. Keep the existing Opera 1.0.0 submission separate from 1.2.0 candidates.

| Target | Distribution | Present state |
| --- | --- | --- |
| Opera | Opera Add-ons | 1.0.0 uploaded as draft; validator concerns and genuine demo captures outstanding. |
| Edge | Microsoft Edge Add-ons / Partner Center | 1.2.0 candidate built; developer enrollment and native testing pending, not submitted. |
| Chrome | Chrome Web Store | 1.2.0 candidate built; sign-in required, not submitted. |
| Brave | Chrome Web Store | Candidate reuse, native smoke testing required. |
| Vivaldi | Chrome Web Store | Candidate reuse, native smoke testing required. |
| Firefox | Mozilla Add-ons | Unsigned 1.2.0 candidate built; native testing, signing and store validation pending. |
| Safari | App Store Connect | API parity and packaging pending. |

One canonical Git repository and release lineage. Each store has independent acceptance, publishing and rollback gates. A packaged candidate is not a published extension. Never ship private profiles, personal bookmark exports, or locally sensitive data. No cost or developer agreement acceptance without authorization.


## Firefox local-only candidate

Build with `python3 tools/build-firefox.py KG-FIREFOX-1.2.0-RC.zip`; verify with `python3 tools/test-firefox.py`. Firefox desktop 140 or newer, unsigned; temporary loading only until Mozilla signs it. The canonical engine files are byte-identical. The builder adapts bookmark APIs to promises and the manifest background to an event page, removes activeTab/scripting/favicon permissions, and disables the tested Chromium-dependent native AI, WebMCP, active page summary and prefilled GitHub feedback transmission. Generic resource icons are used, not site favicons. Feedback is an explicitly navigated blank GitHub issue; copy text manually. No bookmark URLs or drafts are transmitted by the extension itself. HTML export omits Firefox separators; do not treat it as a complete native Firefox backup. Native browser execution, data consent review, signing and certification are still pending. No claim of Firefox feature parity or Android support.
