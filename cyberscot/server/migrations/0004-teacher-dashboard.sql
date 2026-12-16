-- v0.4-test.7 dashboard support. Additive only: existing schools, codes and progress remain intact.
ALTER TABLE class_pupils ADD COLUMN pupil_number INTEGER;
ALTER TABLE class_pupils ADD COLUMN code_ciphertext TEXT;
ALTER TABLE class_pupils ADD COLUMN code_iv TEXT;
CREATE TABLE IF NOT EXISTS class_staff (
  class_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  staff_id TEXT NOT NULL REFERENCES staff_accounts(id),
  granted_at TEXT NOT NULL,
  revoked_at TEXT,
  PRIMARY KEY(class_id, staff_id),
  FOREIGN KEY(class_id, school_id) REFERENCES classes(id, school_id)
);
CREATE INDEX IF NOT EXISTS class_staff_staff ON class_staff(staff_id, school_id);
CREATE INDEX IF NOT EXISTS class_pupils_school ON class_pupils(school_id, class_id);
CREATE UNIQUE INDEX IF NOT EXISTS class_pupils_class_number
  ON class_pupils(class_id, pupil_number) WHERE pupil_number IS NOT NULL;
