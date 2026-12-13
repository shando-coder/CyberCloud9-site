# v0.4-test.1 — 13 December 2026

Published to main at owner request for testing. Includes the teacher account page and the tested server source. This is not the completed v0.4 release. Pupil application stays v0.3.

Cloudflare still runs the original pupil API. Registration/sign-in are unavailable until a backed-up database migration, private approval import and multi-module Worker deployment are completed. RESEND_API_KEY has been configured by the owner, but no live email delivery test has occurred. Preserve existing DB and ADMIN_TOKEN. See server/README.md for implementation and remaining release gates.

Only the frontend is automatically published by GitHub Pages. Pushing server files does not deploy a Cloudflare Worker. Never publish the private CSV or generated eligibility SQL.
