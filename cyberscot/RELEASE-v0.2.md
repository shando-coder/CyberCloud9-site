# CyberScot v0.2 — school feedback revision

Scope: Cyber Ready practice pages (12 standard steps, four inbox steps and the separate inbox final case). The website revision appears on CyberScot entry/resource/demo pages. Formal SCQF assessment criteria are unchanged.

- Four core questions per page; page-level feedback only after a complete submission.
- Correctness is not announced on selection or change. Incomplete pages ask for missing responses without marking supplied ones.
- Navigation focuses the heading without scrolling it into the middle, then requests scroll position zero. Submission feedback retains a separate focused result.
- One collapsed, teacher-directed optional extension per step (17 total), with locally saved notes. Extensions never contribute to achievement.
- Rewritten options with closely matched lengths. Standard questions: maximum within-question word-count ratio 1.2; 3 of 48 have a uniquely longest correct answer. Inbox/final options also reviewed.
- Main recurring cast: Isla, Leila, Niamh, Rowan, Mairi; Hamza, Adam, Rory, Euan, Callum. Supporting examples: Sophie and Jamie.
- v0.2 has separate storage keys because content changed; old local records remain stored. It does not silently carry old passes into new questions.
- A selected practice code is remembered across the Ready and Inbox areas on the same browser.

## Verification

`cd cyberscot/tests && npm install && npm test` (Node 22+).

Tests use jsdom and isolated storage, not physical pupil devices. They cover all steps, complete/incomplete/incorrect submissions, delayed feedback, extension independence, navigation scroll calls, final-case separation and completion, saved final drafts and same-browser resumption. Separate storage with the same code starts empty: cross-device resume is explicitly NOT SUPPORTED.

No full visual browser rendering audit is claimed by these tests. Check the released page in a school browser, including keyboard navigation and zoom.

## Cross-device blocker

The live `/cyberscot/ready/api/record` GET returned HTTP 404 on 11 December 2026. No backend route is present in this repository. Existing Ready code tried to upload completed records using a browser-generated token; it did not restore working progress by pupil code. Those unsupported upload attempts are removed from the new practice flow. Legacy record links still fail clearly if unavailable.

A production sync service must save drafts and completed work, authenticate/authorise pupil codes appropriately, restore by authorised code, and handle version/conflict/offline behaviour. No new service or database has been deployed in this revision. The teacher notes contain a two-device acceptance checklist.

Optional extension time is excluded from the core learning-hour estimate; pilot timing should be reviewed after the increase in core questions. This is a practice-content release, not formal qualification approval.
