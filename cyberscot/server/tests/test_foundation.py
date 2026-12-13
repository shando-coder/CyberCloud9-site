import csv
import importlib.util
import sqlite3
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('allowlist', ROOT / 'scripts/prepare_allowlist.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class FoundationTests(unittest.TestCase):
    def test_migration_preserves_legacy_progress_and_enforces_school_links(self):
        db = sqlite3.connect(':memory:')
        db.execute("CREATE TABLE pupil_progress(code_hash TEXT PRIMARY KEY,data TEXT NOT NULL,version INTEGER NOT NULL,updated_at TEXT NOT NULL)")
        db.execute("INSERT INTO pupil_progress VALUES('legacy','{\"saved\":true}',7,'before')")
        db.commit()
        before = db.execute('SELECT * FROM pupil_progress').fetchall()
        migration = (ROOT / 'migrations/0001_teacher_foundation.sql').read_text()
        db.executescript(migration)
        db.executescript(migration)
        self.assertEqual(before, db.execute('SELECT * FROM pupil_progress').fetchall())
        self.assertEqual(0, db.execute('SELECT COUNT(*) FROM class_pupils').fetchone()[0])
        for school in ['a', 'b']:
            db.execute('INSERT INTO schools(id,name,created_at) VALUES(?,?,?)', (school,school,'now'))
        db.execute("INSERT INTO classes(id,school_id,name,created_at) VALUES('class-a','a','Test','now')")
        with self.assertRaises(sqlite3.IntegrityError):
            db.execute("INSERT INTO class_pupils VALUES('legacy','class-a','b','now',NULL)")
        db.execute("INSERT INTO class_pupils VALUES('legacy','class-a','a','now',NULL)")
        with self.assertRaises(sqlite3.IntegrityError):
            db.execute("DELETE FROM classes WHERE id='class-a'")

    def test_import_normalises_deduplicates_and_preserves_revocation(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / 'input.csv'
            output = Path(directory) / 'output.sql'
            source.write_text('email\n Teacher@Example.org \nteacher@example.org\n')
            self.assertEqual((1, 1), module.prepare(source, output))
            sql = output.read_text()
            self.assertNotIn('teacher@example.org', sql)
            db = sqlite3.connect(':memory:')
            db.executescript((ROOT / 'migrations/0001_teacher_foundation.sql').read_text())
            db.executescript(sql)
            db.execute("UPDATE staff_allowlist SET revoked_at='revoked'")
            db.commit()
            db.executescript(sql)
            self.assertEqual(('revoked',), db.execute('SELECT revoked_at FROM staff_allowlist').fetchone())
            with self.assertRaises(FileExistsError):
                module.prepare(source, output)
            source.write_text('email\ninvalid\n')
            with self.assertRaises(ValueError):
                module.prepare(source, Path(directory) / 'invalid.sql')

if __name__ == '__main__':
    unittest.main()
