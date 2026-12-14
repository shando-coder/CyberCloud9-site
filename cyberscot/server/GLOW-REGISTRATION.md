# Glow self-registration

Owner policy updated 14 December 2026: verified Glow mailboxes may register without manual approval. Email verification establishes mailbox control, not a verified teacher role. No school memberships or administrative permissions are granted by this policy.

Exact domains observed in the owner-provided Teams export:
- glow.sch.uk: 167
- glow.ea.glasgow.sch.uk: 52
- glow.gov.uk: 6
- glowmail.org.uk: 5
- glow.ac.uk: 4
- glow.orkneyschools.org.uk: 2

These cover 236 of 327 exported addresses. The remaining 91 retain their existing individually approved eligibility. This is not an exhaustive national domain directory. Do not infer eligibility from a username prefix, the word glow, arbitrary subdomains, or a generic sch.uk suffix.

Registration normalises case and surrounding whitespace, checks exact domains, and inserts eligibility with source glow-domain-self-registration. Existing entries and revocations are never overwritten. Accounts are created only after redemption of the emailed single-use token. Login, reset and session checks retain revocation and disabled-account enforcement. No database migration is required.

The frontend removes obsolete deployment and manual school-approval messages. School/class management remains under development; empty memberships do not mean pending approval.
