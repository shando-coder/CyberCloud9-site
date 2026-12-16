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

## v0.4 development checkpoint — 13 December 2026 (not live)

- Added additive school/staff/class schema and a private eligibility import tool.
- Added email-first teacher registration, verified password setup, login, reset and logout; expiring single-use links and revoked-session checks.
- Added a teacher account development page and server-only Resend integration.
- Recovered pilot pupil API into version control with wrapper routing; preserved 400-record capacity and optimistic progress saves.
- Added 13 JavaScript tests, two migration/import tests, and a Cloudflare local-runtime check. Existing pupil regression suite passes in mock API mode.
- Teacher dashboard, school administration, live email delivery and production deployment remain outstanding. Live version remains v0.3.


## v0.4-test.7 — Teacher dashboard demonstration

- Responsive purple dashboard with school/classes, pupil totals, real progress, class creation, bulk codes, printable QR slips, CSV exports, and capacity display.
- The per-teacher synthetic demonstration school is isolated from real school records.
- Additive D1 metadata supports pupil numbering and encrypted copies of newly issued codes. Existing progress, hashes, and approval flows are retained.
- Clean relative internal URLs and a CI regression guard prevent chat tracking parameters in CyberScot HTML and JavaScript.
