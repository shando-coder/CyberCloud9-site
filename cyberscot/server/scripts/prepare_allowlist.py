"""Produce a PRIVATE D1 import from a Teams CSV; never commit its output.

Eligibility is not authentication and does not grant school membership.
"""
import argparse
import csv
import datetime
import hashlib
import os
import re
from pathlib import Path


def prepare(source, output):
    with open(source, encoding='utf-8-sig', newline='') as handle:
        reader = csv.DictReader(handle)
        if 'email' not in (reader.fieldnames or []):
            raise ValueError('CSV needs an email column')
        emails = []
        for line, row in enumerate(reader, 2):
            email = (row.get('email') or '').strip().lower()
            if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', email):
                raise ValueError(f'Missing or invalid email on CSV row {line}')
            emails.append(email)
    if not emails:
        raise ValueError('CSV has no accounts')
    unique = sorted(set(emails))
    timestamp = datetime.datetime.now(datetime.timezone.utc).isoformat()
    statements = ['-- PRIVATE: hashed email identifiers remain personal data. Do not publish.']
    for email in unique:
        digest = hashlib.sha256(email.encode('utf-8')).hexdigest()
        # No CSV field is interpolated into SQL. Existing/revoked entries stay unchanged.
        statements.append(
            "INSERT INTO staff_allowlist(email_hash,source,approved_at) "
            f"VALUES('{digest}','owner-approved-teams-export','{timestamp}') "
            "ON CONFLICT(email_hash) DO NOTHING;"
        )
    fd = os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'w', encoding='utf-8') as handle:
        handle.write('\n'.join(statements) + '\n')
    return len(unique), len(emails) - len(unique)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    count, duplicates = prepare(args.csv, args.output)
    print(f'Prepared {count} unique entries; removed {duplicates} duplicates. No access granted.')
