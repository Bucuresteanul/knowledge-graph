# Knowledge Graph — Opera pilot 0.1.0
Private development candidate. No open-source license granted yet, pending dependency and ownership review.

Install locally: unpack ZIP, open opera://extensions, enable developer mode, choose Load unpacked and select `extension` (the folder containing manifest.json). Click the extension icon and Open manager. Only bookmarks permission is requested; the code has no bookmark mutation calls, network calls, telemetry or persistent storage. The permission itself is read/write in Chromium, not a read-only permission.

Inventory reads live bookmarks, groups exact URLs, and exports a basic Netscape HTML backup (folder hierarchy and titles/URLs, not all browser metadata). The existing GOLD MASTER REASONING-ENGINE.js is reused byte-for-byte as reasoning.js. To query personal GOLD knowledge, select DATA.json from your local GOLD MASTER folder if schema 3, or SESSION-KE04.json; it remains in page memory. No live SQLite connection or neural inference. Closing/reloading the tab discards that imported session. Browser installation has not been tested; tests use synthetic fixtures in Node. Do not delete bookmarks until a current backup has been independently checked. No personal data, trained weights or historical bundles are included.

Run `node tests/test.cjs`. Proposed license MPL-2.0 pending audit; do not publish this candidate yet. Next: test actual Opera API and protected roots, then implement transactional-style preview and explicit approval for reset/import (browser APIs are not transactional).
