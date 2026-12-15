# CyberScot v0.4-test.4 — staff registration policy and deployment

Status: implementation candidate, not a verified production release. This supersedes the domain-based registration policy in the previous GLOW-REGISTRATION.md.

## Eligibility
- The original approved individual addresses continue to register directly.
- Glow mailbox control is not proof of staff status. A new address receives no registration link until an administrator independently approves it, or a school administrator with a verified, active school membership invites the colleague.
- Approval requests are unverified claims, not proof of role. No mail is sent and no eligibility is granted by submitting a request. Review privately against an independent staff directory or direct school confirmation. Do not approve based solely on the requester's email or self-attestation.
- An invited colleague receives a single-use seven-day link. The inviter must still be an eligible, enabled school administrator for that school when redeemed. Successful redemption grants ordinary teacher membership only.
- Previous domain-only grants are quarantined, not deleted; their tokens are invalidated. Accounts and pupils remain intact. Previously self-registered staff need independent review. Existing or revoked recipients must be reviewed by an administrator rather than silently reinstated.
- Requests/invitations accept valid domain names ending in .ac.uk or .sch.uk plus the six known exact Glow domains. Domain eligibility is not staff eligibility; other legitimate addresses can still be individually approved after independent validation. No new database migration is needed when upgrading from test.3 with migration 0003 already applied.

## Interim operator approval
Use the private Cloudflare D1 console (or equivalent authenticated operator tooling), not public client-side admin credentials. A dedicated administrator UI is planned for the later admin portal.

Review requests privately:
```sql
SELECT email_hash, email, school_name, requested_at, status
FROM staff_approval_requests WHERE status='pending' ORDER BY requested_at;
```
Only after independent confirmation, replace HASH_FROM_REVIEW with the exact hash of the reviewed row (not a guessed email), then run:
```sql
INSERT INTO staff_allowlist(email_hash,source,approved_at)
SELECT email_hash,'administrator-approved',strftime('%Y-%m-%dT%H:%M:%fZ','now')
FROM staff_approval_requests WHERE email_hash='HASH_FROM_REVIEW' AND status='pending'
ON CONFLICT(email_hash) DO UPDATE SET source='administrator-approved',
 approved_at=excluded.approved_at, revoked_at=NULL
WHERE staff_allowlist.source='glow-domain-self-registration';
```
Confirm an active eligible record exists and then mark the request approved:
```sql
UPDATE staff_approval_requests SET status='approved',reviewed_at=unixepoch()
WHERE email_hash='HASH_FROM_REVIEW' AND status='pending'
AND EXISTS (SELECT 1 FROM staff_allowlist a WHERE a.email_hash=staff_approval_requests.email_hash
AND a.revoked_at IS NULL AND a.source<>'glow-domain-self-registration');
```
A previously revoked original or otherwise explicitly revoked account is not automatically restored. Investigate separately. Reject by changing only the request status and reviewed_at, never granting eligibility. Notify approved staff through an independently confirmed channel, asking them to register. Do not grant school membership based solely on the entered school name. Confirm affiliation independently and provision it separately; only explicitly designated school administrators may invite. The school directory, school provisioning UI and central approval UI remain outstanding.

## Deployment gates
1. Back up the production D1 database and record the current Worker version. Keep the current staff-auth setting enabled throughout this release; do not rotate or replace existing secrets, DB bindings, or configuration.
2. Run the existing Node tests (Node 22.13+): `node --test cyberscot/server/tests/*.test.mjs`. Run the Miniflare runtime check and UI/pupil regressions using the server README.
3. Do not apply a migration for this release. Confirm migration 0003 is already present and preserve the approved staff rows, pupil codes, progress and save versions.
4. Deploy the complete Worker with all modules and the existing DB binding, secrets and configuration unchanged. Keep STAFF_AUTH_ENABLED=true. Publish the matching teacher account page and script.
5. Run isolated regression and Miniflare runtime tests with synthetic data. Smoke-test the live site and Worker without sending real email or changing staff records. Confirm registration remains restricted to individually approved accounts and authorised invitations, and confirm pupil routes still work. Do not send bulk emails.
6. If any release check fails, do not merge or deploy. Never roll back to unrestricted Glow self-registration.

No new live email or production migration is performed by the branch commits. Review request-data retention and privacy with WCS before wider deployment.
