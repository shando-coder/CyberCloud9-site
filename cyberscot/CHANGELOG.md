# CyberScot application changelog

## v0.3 — 11 December 2026

- Prominent pupil-code entry on Pupil courses, Cyber Ready and Festival Inbox.
- Start or continue learning button and separate local demo option.
- Visible application v0.3 labels; learning schema and progress keys remain unchanged.
- Existing online autosave, restore, offline retry and conflict protection retained.
- Recovered unpublished work and fixed a missing function closing brace found by regression tests.
- Tests passed for 16 practice steps, separate final case, extensions, page feedback, navigation, same-browser resume, isolated-browser restore, stale-save conflicts and offline retry (mock API for this release).

The user explicitly moved the configurable increase from 400 to 1000 pupils to v0.5. The live Worker, database, existing records and capacity are unchanged. Teacher dashboard remains v0.4. No 1000-user load-test or physical-device test is claimed.

Rollback: revert the CyberScot files in this release only. Preserve newer unrelated repository changes. The last live CyberScot source is included in main commit 0457a3354afc402d640bb104f7b5538171045ccc. No database rollback is needed.
