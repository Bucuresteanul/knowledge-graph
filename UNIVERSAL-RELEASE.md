# Universal Release Engine — independent compatibility tracks

One canonical source and a version lineage. Separate adapters and packages, not four forks.
The read-only candidate workflow uses an independent matrix for Opera, Chrome, Edge and Firefox.
A target failure does not cancel the successful targets. A common regression blocks all
targets because each runs the same shared tests first. An artifact means static verification
only; it is never evidence of installation or store publication.

## Capability and release policy
- Core: bookmark inventory, search, protected import, explicit approval for new folders,
  conservative undo. A core defect or privacy/security regression blocks affected builds;
  when impact is unknown, block all until assessed.
- Optional capabilities: local browser AI, WebMCP, favicons, active page summaries.
  Probe actual APIs and handle runtime rejection; never infer support from Chromium alone.
  Where unavailable, disable the feature and retain a safe deterministic alternative, without
  adding network access or requesting excessive permissions. Firefox's current desktop build
  already deliberately excludes experimental native AI, WebMCP and active page summaries.
- If an optional feature works in Opera but fails in Edge, leave Edge on its preceding
  approved release or build Edge with that optional feature disabled. Fix or adapt only
  the browser-specific integration; don't rewrite or fork the shared engine.
- Published versions may temporarily differ between stores. Retain the source commit,
  package digest, review outcome and native smoke evidence per target. Never overwrite an
  approved earlier artifact. If a rollback is required, submit a corrected higher version
  with compatible local data handling; do not assume stores accept downgrades.
- Native smoke tests on each real browser are mandatory before a new store submission:
  disposable profile, synthetic bookmarks, install/update, search, import, approval,
  undo, taxonomy preservation and absent-API fallback. Store validation is distinct.
- No automatic store submission yet: credentials, per-store API integration, permission
  confirmation and manual/native validation gates remain pending. No remote code download,
  secrets, personal bookmarks or private datasets in release artifacts.

## Usage
Run `python3 tools/release-candidate.py edge /tmp/kg-edge-unique` from repository root
(or choose opera, chrome, firefox). Requires Python 3 and Node.js 24 for the existing tests.
Outputs a deterministic ZIP plus candidate.json with SHA-256 and explicit pending native/store gates.
Use a fresh output directory outside the source tree. No store or user profile is modified.
The Actions workflow builds independently and retains only successful candidates for seven days.
The implementation is infrastructure-only and leaves the existing 1.2.0 extension unchanged.
