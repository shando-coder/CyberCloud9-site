-- v0.4-test.3: quarantine domain-only eligibility. Preserve accounts and pupil data.
UPDATE staff_allowlist SET revoked_at=COALESCE(revoked_at,strftime('%Y-%m-%dT%H:%M:%fZ','now'))
WHERE source='glow-domain-self-registration';
DELETE FROM staff_tokens WHERE email_hash IN
 (SELECT email_hash FROM staff_allowlist WHERE source='glow-domain-self-registration');
CREATE TABLE IF NOT EXISTS staff_approval_requests (
 email_hash TEXT PRIMARY KEY, email TEXT NOT NULL COLLATE NOCASE, school_name TEXT NOT NULL,
 requested_at INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending'
 CHECK(status IN ('pending','approved','rejected')), reviewed_at INTEGER
);
CREATE TABLE IF NOT EXISTS staff_invitations (
 token_hash TEXT PRIMARY KEY, email_hash TEXT NOT NULL, school_id TEXT NOT NULL REFERENCES schools(id),
 inviter_id TEXT NOT NULL REFERENCES staff_accounts(id), inviter_email_hash TEXT NOT NULL,
 expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, revoked_at INTEGER, redeemed_at INTEGER
);
CREATE INDEX IF NOT EXISTS staff_invitation_recipient ON staff_invitations(email_hash);
