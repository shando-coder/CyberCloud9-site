# CyberScot release handover — 11 December 2026

Authoritative application repository: shando-coder/CyberCloud9-site. Preserve unrelated HomeHub changes.

## v0.3 pupil-access release

Recovered prominent pupil entry on Pupil courses, Ready and Inbox, Start or continue learning, separate demo button and application v0.3 badges. Learning schema and existing progress keys stay v0.2 deliberately. Both test harnesses load the new shared entry helper.

Live baseline: 8c85d2a6c4e3865ee7dac47eadc492ae0df66a1a. Latest main observed: 0457a33 (HomeHub update); no subsequent CyberScot changes at recovery.

Capacity deferred to v0.5 by user instruction: current Worker source and D1 schema exist only in the owner's Cloudflare dashboard. Do not replace the Worker with an invented schema. Capacity remains 400 until verified otherwise. Required change: configurable registration capacity default 1000, applied only when creating records, never when accessing existing records. Test atomic capacity enforcement with concurrent registration, explicit capacity errors, existing-user access at full capacity, and record preservation. Export a backup before migrations. Do not load-test production with real pupil records.

Infrastructure: cyberscot-progress-api.iain-shand.workers.dev, D1 cyberscot-progress bound as DB. ADMIN_TOKEN stays server-side. Existing pupil GET /progress and optimistic PUT /progress must remain compatible. No secrets belong in this repository.

## Ordered milestones

v0.3: publish recovered pupil access and retain tested saving, restore, offline retry and conflict protection. Existing capacity remains 400.
v0.4: server-enforced teacher/school/class roles, code issuance, exports, reports, inactive evidence retention, admin allocation and capacity warnings at 80/90/100%, rate limits.
v0.5: configurable 1000-pupil capacity increase, capacity boundary and concurrency tests; secure CyberScot Studio, content separated from application code, stable IDs, rich text, in-context editing, drafts, preview and publishing.
v0.6: revision history, review/approval workflow, rollback, audit, approved assessment locking and pupil assessment-version evidence; separate application/content/assessment version identifiers.
v0.7: complete Cyber Ready, proposed SCQF L4, 10 hours/1 credit, four missions and final practical, specifications and verification documentation.
v0.8: complete Cyber Investigator, proposed SCQF L5, 10 hours/1 credit, four missions and independent investigation on the same platform.
v0.9: controlled multi-school pilot, synthetic load tests, browser/network/accessibility/security review, curriculum and IV feedback.
v1.0 RC1: verified stable platform and both programmes, documentation, backup/recovery and no critical defects.

Each release must preserve records, use non-destructive migrations, record tests and commit, verify live deployment, retain rollback instructions and report blockers honestly. Both programmes remain proposed SCQF provision until formally approved. The 1000 allocation is configurable pilot capacity, not a permanent ceiling or a claim of 1000 simultaneous users.

## Capacity and cost review

Reference: https://developers.cloudflare.com/workers/platform/pricing/ and https://developers.cloudflare.com/d1/platform/pricing/
Published free allowances checked 11 December 2026: 100,000 Worker requests/day; D1 5 million rows read/day, 100,000 rows written/day, 5 GB total storage. Actual account plan/usage is not yet inspected. Index updates also count as writes. A save currently makes a PUT and confirming GET, plus possible browser CORS preflight. 1000 pupils saving 50 times is already 100,000 application requests before other traffic. Registered-record capacity is therefore distinct from daily activity and concurrency. Do not promise free operation or upgrade billing without checking actual usage and approval.

## Rollback

Recovered source is retained on cyberscot-v03-recovery. No production database change has been performed. Once published, revert only CyberScot release changes, never reset the whole repository over newer HomeHub commits. Retain the old Worker deployment and database export for infrastructure rollback; avoid restoring a stale database over new pupil work.


## CyberScot URL standard

Internal links should use clean relative URLs wherever possible. Never add the chat tracking query parameter to CyberScot navigation, redirects, QR destinations, or access slips. Keep functional query parameters such as pupil codes, authentication tokens, and approval tokens intact. The staff CI workflow scans every CyberScot HTML and JavaScript file for this tracking parameter on future changes.

v0.4-test.7 adds an additive dashboard migration. Export a D1 backup before applying migrations. Existing one-way pupil-code hashes cannot be reversed; original codes remain valid, but only newly issued codes have an encrypted copy for dashboard reprinting.
