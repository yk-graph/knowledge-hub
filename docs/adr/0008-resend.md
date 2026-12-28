# 0008. Resend for email

- Status: Accepted
- Date: 2026-12-27

## Context

Every account starts with an invitation by email, and password reset will need email too. Sending from the Mac mini itself would often end in spam folders.

## Decision

Send email through Resend, from the owner's own domain. `apps/web` calls its HTTP API directly, because one request is all the app needs.

## Alternatives considered

| Option                                       | Why not chosen                                                       |
| -------------------------------------------- | -------------------------------------------------------------------- |
| Copy the invitation link and send it by hand | More work for each invitation, and password reset needs email anyway |

## Consequences

- The free tier covers 100 emails a day and 3,000 a month.
- The domain has to be verified in Resend with DNS records. Until then, Resend only delivers to the address of the Resend account.
- `RESEND_API_KEY` and `MAIL_FROM` are settings. Without them, sending an invitation shows an error and stores nothing.
- An invitation is stored only if Resend accepts the email. Acceptance does not prove that it arrived.
