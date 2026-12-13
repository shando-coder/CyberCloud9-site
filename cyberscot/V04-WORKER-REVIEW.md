# v0.4 Worker compatibility review

Reviewed owner-supplied pilot v0.1 Worker on 13 December 2026. Live application baseline: 8b7132bbeb761b563064194a4ac4e649f96f55de. This review does not deploy code or alter data.

## Existing contract to preserve

D1 binding DB, database cyberscot-progress. Table pupil_progress: code_hash TEXT PRIMARY KEY, data TEXT NOT NULL DEFAULT '{}', version INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL.

Codes are CS plus three groups of four uppercase hexadecimal digits generated from six random bytes. Authentication normalises trim/uppercase and hashes the complete code using SHA-256. Existing codes must retain this hashing convention. Never change primary keys or recreate this table.

GET /progress returns data, version and updatedAt. PUT /progress updates only the matching code_hash and version, incrementing version atomically; stale saves return 409 and the latest version. Unknown codes return 401. Request JSON is bounded at 128 KiB. Keep the current pupil client compatible.

POST /admin/create requires the server ADMIN_TOKEN (minimum 32 characters); the secret is compared through SHA-256. Capacity check and creation occur in a single INSERT SELECT statement. MAX_RECORDS is 400. Only registration is capped; existing saves and reads continue at capacity. The configurable 1000 limit remains deferred to v0.5 by explicit owner instruction.

## Teacher and school extension

Add schools, staff memberships, classes and pupil/class links as separate tables. Existing unassigned records must remain accessible to their existing pupil codes and must not become visible to arbitrary schools. Link them only through an authorised administrative process.

Enforce school/cohort permissions in every server operation, including reports and code issuance. Never pass ADMIN_TOKEN to the teacher interface. Preserve assessment evidence when deactivating classes or pupils.

Only hashes of existing pupil codes are stored: their original code values cannot be recovered for printing. Existing teachers must retain issued code lists. New issuance needs a deliberate print/export and recovery policy; do not silently replace existing codes or store plaintext codes merely for convenience.

Identity decision required before implementation: school Microsoft sign-in versus separate CyberScot staff accounts. These require different provisioning, credential recovery and server validation. Pupil access remains code-based in either case.

Before production changes: export D1 backup, retain old Worker deployment, apply additive migrations to a test database, test role boundaries and unassigned legacy records, run pupil save/restore/conflict regression tests, then deploy and verify. Do not mark v0.4 live until the updated Worker and site are both deployed.
