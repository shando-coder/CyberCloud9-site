# CyberScot v0.4 development foundation

Status: pre-release foundation only, 13 December 2026. Live application remains v0.3.
No production database migration, teacher access, email sending or deployment has occurred.

## Confirmed decisions

- Separate CyberScot teacher accounts, with verified email and a CyberScot password. No Glow SSO dependency.
- Owner approved all 327 unique accounts in the uploaded CyberFirst export, including non-teaching staff, on 13 December 2026.
- Exact email allowlist, never domain-wide approval. Teams ownership confers no CyberScot administrative role.
- School membership must be separately authorised server-side. Eligibility alone cannot expose any pupil records.
- Resend domain notifications.cybercloud9.com is verified (Ireland region), confirmed by owner screenshot. Owner reports RESEND_API_KEY saved as a production Cloudflare secret. The key has not been read or tested here. Sending access is restricted to this domain. DMARC began at p=none; tighten after delivery/authentication tests. Free plan daily sending limit is 100, so batch onboarding must respect that limit.
- Current pupil capacity remains 400. Increase/configuration is deferred to v0.5.

## Included and tested

An additive schema for schools, staff accounts, school roles, classes, pupil links and an eligibility allowlist. The existing pupil_progress table is not changed. Legacy records remain unassigned. Archival fields support evidence retention; there are no cascading deletes.

The private importer validates addresses, trims and lowercases them, removes duplicates, and generates SHA-256 eligibility identifiers. The future server must use identical normalisation. It does not import Teams roles or grant school membership. Existing revoked entries are not reactivated by a repeated import. Hashing is not anonymisation: keep the source and generated SQL private.

Run tests:

    python -m unittest discover -s cyberscot/server/tests -v

Prepare an import in a private directory outside any published application:

    python cyberscot/server/scripts/prepare_allowlist.py /private/members.csv /private/allowlist.sql

The output must not be committed, served or logged. Keep the approved source export securely; no addresses or hashes are embedded in this repository.

## Required next work (not implemented)

Recover the supplied v0.1 Worker into version control; extend it without changing pupil code hashes, GET/PUT contracts, version conflicts or capacity. Implement verified-email enrolment, password hashing and reset, expiring single-use tokens, authenticated sessions, request rate limits and server-enforced role checks. Introduce central administrator provisioning, school approval and membership assignment. Build teacher/class management, atomic pupil issuance, printing/export and reports. Existing pupil codes cannot be recovered from their stored hashes.

Add integration tests using a test D1 database and synthetic accounts: token expiry/replay, email enumeration, session revocation, cross-school access denial, unauthorised exports, concurrent issuance/capacity, retained evidence and pupil progress regressions. SQL structure tests alone do not establish API security or D1 runtime compatibility.

Before deployment, export and verify a production D1 backup, retain the old Worker deployment, apply migrations to a test database and run tests. Deploy a verified Worker and frontend together; increment displayed application version only for a completed release. Verify live behaviour. Roll back application/Worker changes without dropping additive tables or overwriting new pupil progress. Never revert unrelated HomeHub work.

## Email adapter checkpoint

Server-only email.mjs implements Resend transactional sending with a fixed sender and HTTPS account-link origin, single-recipient messages, idempotency keys, a timeout and redacted failure handling. Four mocked tests pass; no real emails have been sent. Run `node --test cyberscot/server/tests/email.test.mjs`. API reference checked 13 December 2026: https://resend.com/docs/api-reference/emails/send-email

This adapter is NOT yet wired into a Worker route and must not be deployed alone. The linked teacher-account.html page is not implemented yet. Before enabling sending, implement the page and token endpoints, enforce 30-minute expiry and single use server-side, add safe retry behaviour using the same request identifier, and turn off email link/open tracking for account tokens. Provider acceptance is not delivery confirmation. The next live test requires a deployed integrated Worker and one explicitly agreed recipient; do not send messages to the approval list.
