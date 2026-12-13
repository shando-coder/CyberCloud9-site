-- CyberScot v0.4 development foundation. Apply to a backed-up test database first.
-- Deliberately does not alter pupil_progress or the current 400-record cap.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS staff_allowlist (
  email_hash TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  approved_at TEXT NOT NULL,
  revoked_at TEXT
);
CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','inactive')),
  allocation INTEGER CHECK(allocation IS NULL OR allocation >= 0),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  verified_at TEXT,
  disabled_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS school_staff (
  school_id TEXT NOT NULL REFERENCES schools(id),
  staff_id TEXT NOT NULL REFERENCES staff_accounts(id),
  role TEXT NOT NULL CHECK(role IN ('teacher','school_admin')),
  granted_at TEXT NOT NULL,
  revoked_at TEXT,
  PRIMARY KEY(school_id, staff_id)
);
CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id),
  name TEXT NOT NULL,
  allocation INTEGER CHECK(allocation IS NULL OR allocation >= 0),
  created_at TEXT NOT NULL,
  archived_at TEXT,
  UNIQUE(id, school_id)
);
CREATE TABLE IF NOT EXISTS class_pupils (
  code_hash TEXT PRIMARY KEY REFERENCES pupil_progress(code_hash),
  class_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  inactive_at TEXT,
  FOREIGN KEY(class_id, school_id) REFERENCES classes(id, school_id)
);
CREATE INDEX IF NOT EXISTS class_pupils_class ON class_pupils(class_id);
CREATE INDEX IF NOT EXISTS classes_school ON classes(school_id);
CREATE INDEX IF NOT EXISTS school_staff_staff ON school_staff(staff_id);
