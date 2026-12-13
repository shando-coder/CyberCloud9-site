-- Additive authentication migration; does not modify pupil_progress.
CREATE TABLE IF NOT EXISTS staff_tokens (
 token_hash TEXT PRIMARY KEY,
 email TEXT NOT NULL COLLATE NOCASE,
 email_hash TEXT NOT NULL,
 purpose TEXT NOT NULL CHECK(purpose IN ('verify','reset')),
 credential_hash TEXT,
 expires_at INTEGER NOT NULL,
 claim_id TEXT UNIQUE,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_tokens_expiry ON staff_tokens(expires_at);
CREATE TABLE IF NOT EXISTS staff_sessions (
 token_hash TEXT PRIMARY KEY,
 staff_id TEXT NOT NULL REFERENCES staff_accounts(id),
 credential_hash TEXT NOT NULL,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_sessions_staff ON staff_sessions(staff_id);
CREATE INDEX IF NOT EXISTS staff_sessions_expiry ON staff_sessions(expires_at);
CREATE TABLE IF NOT EXISTS staff_rate_limits (
 key TEXT PRIMARY KEY,
 count INTEGER NOT NULL,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_rate_limits_expiry ON staff_rate_limits(expires_at);
