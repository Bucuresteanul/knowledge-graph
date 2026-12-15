# Knowledge Graph — Opera pilot 0.4.0
Private development candidate. No open-source license granted yet, pending dependency and ownership review.

Install locally: unpack ZIP, open opera://extensions, enable developer mode, choose Load unpacked and select `extension` (the folder containing manifest.json). Click the extension icon and Open manager. Only bookmarks permission is requested; the code has no bookmark mutation calls, network calls, telemetry or persistent storage. The permission itself is read/write in Chromium, not a read-only permission.

Inventory reads live bookmarks, groups exact URLs, and exports a basic Netscape HTML backup (folder hierarchy and titles/URLs, not all browser metadata). The existing GOLD MASTER REASONING-ENGINE.js is reused byte-for-byte as reasoning.js. To query personal GOLD knowledge, select DATA.json from your local GOLD MASTER folder if schema 3, or SESSION-KE04.json; it remains in page memory. No live SQLite connection or neural inference. Closing/reloading the tab discards that imported session. Browser installation has not been tested; tests use synthetic fixtures in Node. Do not delete bookmarks until a current backup has been independently checked. No personal data, trained weights or historical bundles are included.

Run `node tests/test.cjs`. Proposed license MPL-2.0 pending audit; do not publish this candidate yet. Next: test actual Opera API and protected roots, then implement transactional-style preview and explicit approval for reset/import (browser APIs are not transactional).

## 0.2.0 — reconciliation pilot

Inventory now shows exact URL cardinality separately from bookmark count. The HTML reference is read into an inert template, not inserted into the visible document. Reconciliation lists missing exact strings, unexpected exact strings, duplicate groups, and paths without an expected suffix (browser root and import wrapper are tolerated). URL normalization by Opera can produce both a missing and unexpected string; do not treat these as confirmed lost links. The JSON report stays local and may contain private bookmarks. The actual browser tree is never modified. The comparison is URL-based and is not proof of complete folder equivalence, title fidelity, or browser metadata preservation.
Tests: `node tests/test.cjs && node tests/audit.cjs`. Real GOLD reference structure checked with an lxml-derived DOM surrogate; native browser HTML parser/UI has not been tested for 0.2.0 because the local Chromium executable is unavailable. No personal content is packaged. License still pending.

## 0.3.0 — Experience
An Opera entry point for the existing personal intelligence platform, not a replacement for GOLD. Dashboard, navigation, global query, folder drill-down, resource detail, progressive result loading, audit and session metrics. GOLD detail shows stored documents, tags, projects, and recorded relationships; no generated answers, embeddings, live database or automated crawling. The reasoning engine is byte-identical to OSS01. Theme toggle is in-memory only. All data remains local, no telemetry or network permissions; opening a web link intentionally navigates to that website. Browser bookmarks are never edited.
Run `node tests/test.cjs && node tests/audit.cjs && node tests/workspace.cjs`. JavaScript syntax and referenced DOM IDs checked. Browser UI rendering and real Opera integration are pending (local Chromium binary unavailable).

## 0.4.0 — CORE INTEGRATION
The original GOLD MASTER JavaScript Core, Cognitive and Reasoning engines are now included byte-for-byte, with a new interface for session projection and evidence retrieval. Core projects the loaded session using empty historical identity/proposal/quality dossiers; this is NOT historical identity reconciliation or quality scoring. Cognitive returns lexical candidates, source types, recorded categories, literal quote verification, recorded relations and textual discrepancies. It does not generate an answer or verify external facts. Personal notes excluded by default. Session schema 3 validated using the original Cognitive validator. The local private GOLD fixture was tested outside the release. No session data, model weights, URLs, historical evidence dossiers or private archives are bundled.

### Historical integration ledger
| GOLD component | State |
|---|---|
| REASONING-ENGINE.js | Exact source, search and relation navigation; comparison API present, UI pending |
| CORE-ENGINE.js | Exact source, session projection; historical dossier bridge pending |
| COGNITIVE-ENGINE.js | Exact source, candidate search and citation verification |
| SECURITY-ENGINE.js / KNOWLEDGE-SECURITY.py / PRIVATE | Source present in original archive; vault integration and security review pending |
| KNOWLEDGE-DB.py / SERVIDOR-LOCAL.py | Local SQLite/FTS and server; native bridge not yet designed |
| KNOWLEDGE-EMBEDDINGS.py / MODEL.json / NEURAL-MODEL.json | Historical artifacts; no new model training or semantic validation |
| DISCOVERY-ENGINE.py / DYNAMIC-GRAPH.py / COLLECTIVE-ENGINE.py | Historical executable Python modules; extension adapters pending |
| KNOWLEDGE-CONNECTORS.py / KNOWLEDGE-CRAWLER.py | Historical modules; permission and network policy review before integration |
| Project, Quality, Mass and Relations HTML | Historical dossiers, not live synchronized views |

Run all four Node suites: `node tests/test.cjs && node tests/audit.cjs && node tests/workspace.cjs && node tests/intelligence.cjs`. Native Opera 0.4 UI testing pending. No new permissions or telemetry.

## 0.5.0 — Bóveda y grafo
The original GOLD MASTER SECURITY-ENGINE.js is included byte-for-byte: KGVAULT1, PBKDF2-SHA256 (600,000 iterations), AES-256-GCM, random salt and IV. Export an encrypted session file or explicitly save one encrypted copy in extension-origin IndexedDB. Unlock with the passphrase; it is not persisted. No plaintext session is written to storage by this feature. Use a unique long passphrase; no reset/recovery exists. Store a separate encrypted file before replacing the local slot or uninstalling the extension. An unpacked extension loaded from a different path may have a different extension ID/storage. Clearing the local slot is not forensic erasure; memory, OS, downloads and backups are outside this guarantee. Do not rely on this as an independently audited security product. Existing original plaintext GOLD files are not changed. Closing the GOLD session removes loaded UI data; closing/reloading the tab drops the session state. 
The graph indexes declared directed relations in the loaded session and presents linked resources, degrees, search and inbound/outbound navigation. It does not infer new edges, verify relationship truth, or integrate the historical Python graph journal yet. No additional permissions, network or telemetry. The previous description of no persistent storage applies only to versions <=0.4.0; this release has explicit encrypted storage. 
Run all five suites: `for f in tests/*.cjs; do node "$f" || exit; done`. The crypto and graph index tests run in Node with synthetic data. Native Opera UI and IndexedDB lifecycle must be checked on the actual installed browser. The prior 0.4 release was reported functional by the user; 0.5 is a new candidate.
