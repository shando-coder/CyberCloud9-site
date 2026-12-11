# Cyber Ready v0.2 — online progress integration

Connects Ready and Festival Inbox to the existing Cloudflare progress service. No admin token, administration endpoint call, or new pupil issuance is included.

- Stores both modules under data.cyberscotV02, preserving unrelated record data.
- Loads the online record before rendering pupil activities; saves partial answers, attempts, completion and extensions.
- Debounces saves, sends the server version, confirms writes by reading back, and clearly reports online/offline/conflict status.
- Retains pending drafts locally. HTTP 409 stops writes, including after reload. Loading newer online work requires confirmation and keeps a local recovery copy.
- DEMO-001 remains device-only. Existing offline teacher-generated labels are explicitly distinguished from online codes.
- Existing v0.2 content and local-storage keys are retained.

Validation: all 16 practice steps and separate final case passed interaction regression tests. Live API tests used the supplied test record with independent jsdom browser storage, covering Ready and Inbox restore, HTTP 409 rejection, conflict persistence across reload, recovery, and offline retry. The original test record data was restored afterward; its version advanced normally. No physical-device or 400-record load test was performed; the server’s existing 400-record cap was not changed.

Run locally: npm install in cyberscot/tests, then npm test. Live tests require LIVE_PROGRESS_TEST=1 and PUPIL_TEST_CODE set to a disposable test record. Never use a real pupil record for integration tests.
