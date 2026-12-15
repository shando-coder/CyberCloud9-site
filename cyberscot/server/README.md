# CyberScot v0.4 development — teacher authentication checkpoint

15 December 2026. The v0.4-test.5 release includes teacher account registration and school/college email eligibility; it does not include the planned teacher dashboard. No production database migration or real email send is part of this release.

## Confirmed configuration and decisions

- Separate CyberScot accounts; teachers verify their approved email and then choose a password. No Glow SSO dependency.
- Owner approved all 327 unique accounts from the uploaded CyberFirst export, including non-teaching staff. Match exact normalised email, never an entire domain. Team owners do not receive CyberScot administrator permissions.
- School membership is separately authorised. An account with no approved membership sees no schools or pupil data.
- Resend notifications.cybercloud9.com is verified in Ireland. Owner reports RESEND_API_KEY saved as a production Cloudflare secret with domain-restricted Sending access. The secret has not been read here. DMARC starts at p=none; tighten after delivery tests.
- Capacity remains 400 until v0.5. Existing codes, progress hashes and save-version behaviour are unchanged.

## Implementation

worker.mjs routes /staff/* to staff-auth.mjs, otherwise to the recovered pilot v0.1 pupil-api.mjs. The latter preserves the owner-supplied API contract; it has been reformatted, so it is not a byte-identical archived deployment. Preserve the actual deployed Worker version for rollback.

Staff routes are disabled unless STAFF_AUTH_ENABLED is the string true. Apply both migrations to a test database before enabling them. Production needs the existing DB and ADMIN_TOKEN plus RESEND_API_KEY. Use Node compatibility (tested with compatibility date 2026-12-13 and nodejs_compat). Do not replace a production Worker with only one module.

Routes: POST /staff/register, /staff/reset-request, /staff/complete, /staff/login, /staff/logout; GET /staff/me. Verification/password-reset tokens are random 256-bit values, stored as hashes, expire after 30 minutes, and are claimed transactionally once. Passwords are set only after email ownership is proved. Resets invalidate previous credentials and sessions. Sessions last eight hours, are hashed server-side and kept only in browser memory; refreshing requires sign-in. Revocation is checked on every session lookup. The account page removes link tokens from the URL fragment immediately and does not consume links on page load, protecting against mail scanners.

Password hashing uses Node scrypt with N=16384,r=8,p=5 and unique random salts; one of OWASP's documented memory/CPU tradeoffs. Workers local runtime supports it. Production CPU budget, latency and concurrency still need measuring before rollout; do not weaken the hash to fit an unverified plan. Input allows 15–128 Unicode characters. No password, session token, email-link token or provider response body is logged.

Rate limits use atomic database counters: 30 auth attempts/IP/15 minutes, 5/email/15 minutes, one email/minute/address and 90/day overall. The daily email budget leaves headroom below Resend's current free limit of 100, but other senders using the same account may use that headroom. Generic registration/reset responses reduce account enumeration; timing differences from synchronous provider calls remain a hardening item before public release. Provider errors are reported as failures. No automatic email retry is performed; users can retry after a minute. Add an hourly scheduled trigger for expiry cleanup (worker scheduled handler).

## Approval import and migrations

Migrations are additive and leave pupil_progress unchanged. Legacy pupils remain unassigned. Do not infer a school from an email domain. Do not expose unassigned pupils to teachers. No delete cascades are present; archival fields preserve evidence.

    python cyberscot/server/scripts/prepare_allowlist.py /private/members.csv /private/allowlist.sql

Importer validates, normalises and deduplicates addresses, hashes them, and leaves existing revoked entries unchanged. The actual 327-row export passed validation with no duplicates. Keep source and output private: hashes are still personal data. Neither appears in this repository. Existing pupil codes cannot be recovered from their hashes.

## Tests

    npm ci --prefix cyberscot/tests
    node --test cyberscot/server/tests/*.test.mjs
    python -m unittest discover -s cyberscot/server/tests -v
    npm test --prefix cyberscot/tests

13 JavaScript tests plus two Python tests pass. Coverage includes verification before account creation, expiry/replay, concurrent redemption, reset invalidation, logout/revocation, origin blocking, throttling, provider failure, safe page token handling, legacy pupil data preservation, stale-save conflicts and capacity enforcement with reads/writes still allowed at 400. Existing pupil UI/progress tests pass in mock API mode.

Cloudflare runtime check: install Miniflare 5.20261208.1 in a separate development tools directory, then run:

    node cyberscot/server/tests/runtime-check.mjs /path/to/node_modules/miniflare/dist/src/index.js

Passed using workerd 1.20261208.1: real local D1 migrations, scrypt, token completion, login/session and replay rejection. Uses synthetic data, no outgoing email. This does not measure production plan CPU limits or email deliverability. Standard SQLite test adapter does not replace this runtime check.

References checked 13 December 2026:
- https://resend.com/docs/api-reference/emails/send-email
- https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/
- https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

## Remaining v0.4 work and release gates

Build central school/admin provisioning and approvals, teacher/class management, permission-enforced pupil issuance, bulk export/print, progress reports and inactivity controls. Add comprehensive cross-school API tests; current /staff/me only returns active assigned schools and no pupil data. Confirm email delivery to Glow, reset delivery, link tracking disabled, rate-budget behaviour, browser/device support, accessibility and security review. Resolve timing differences and evaluate stronger admin authentication before public exposure.

Before production: back up and verify D1 export, retain current Worker deployment, deploy to a test Worker/database with separate secrets, import approved eligibility data privately, configure cleanup trigger, run integration tests, and measure password CPU/latency/concurrency on the actual plan. Obtain an explicit test recipient before sending email. Do not message the 327-person list.

Deploy only after the isolated regression suite and Miniflare runtime check pass. For v0.4-test.5, preserve the existing Cloudflare Worker configuration, DB binding, secrets and enabled staff authentication; do not run a migration or alter live staff, pupil or progress records. Verify the published teacher page and Worker after deployment. Roll back Worker/site without dropping tables or restoring a stale database over new pupil progress. Preserve unrelated HomeHub changes.
