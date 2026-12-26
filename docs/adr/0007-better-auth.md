# 0007. Better Auth for sign-in

- Status: Accepted
- Date: 2026-12-26

## Context

Sign-in uses email and password, with sessions stored in the database. The open question was whether to use a library or write our own code. The app uses Prisma 8 ([ADR 0005](0005-prisma-8.md)), which is new, so a trial had to show that the library works with it.

## Decision

Use Better Auth 1.7 with `@prisma/orm-better-auth`, the adapter made by the Prisma team. It runs inside `apps/web` and stores everything in our own PostgreSQL, so it adds no service and no cost.

The adapter bundled with Better Auth (`better-auth/adapters/prisma`) supports Prisma 5 to 7 only. Do not use it.

## Alternatives considered

| Option       | Why not chosen                                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
| Our own code | We would write and maintain password hashing, sessions, reset links, and rate limits, which Better Auth already does. |

## Consequences

The trial on 2026-12-26 used Better Auth 1.7.32, the adapter 8.0.1, PostgreSQL 18, and a production build of the app:

| What                      | Result                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Sign-in and sign-out      | Work, also from a Server Component                                                                                      |
| Ending sessions           | Deleting a session on the server signs the person out at the next request                                               |
| Password reset            | Works. A link works once, its token is stored hashed, and all sessions end. An unknown email gets the same answer       |
| Public sign-up            | Can be turned off, with accounts created on the server for invitations                                                  |
| Our names and own columns | snake_case tables, `is_super_admin`, `preferred_locale`, and `current_membership_id` work. The browser cannot set them  |
| Requests from other sites | Refused. Better Auth skips this check when `NODE_ENV` is `test`, so test it in the browser tests                        |
| Rate limit                | Works in production, but a made-up `X-Forwarded-For` header gets around it with the default settings. See the next list |

When building sign-in:

- Turn off public sign-up.
- Take the client's address only from the header Cloudflare sets (`advanced.ipAddress.ipAddressHeaders`), and test that a made-up `X-Forwarded-For` does not get around the rate limit.
- Set `advanced.database.generateId` to `false`, so Prisma creates the IDs as the contract says. The adapter then needs text columns, so UUIDs are stored as text. With `'uuid'`, users would get a UUID too, and every UUID would be version 4.
- Update `better-auth` and `@prisma/orm-better-auth` together. The adapter supports 1.7 only, so moving to 1.8 waits for it.
- pnpm warns that Better Auth wants Prisma 7 or older. This comes from the bundled adapter, which we do not use.

The tables follow Better Auth's official schema, agreed on 2026-12-26. The ER diagram changed as follows:

- `accounts` became `users`, because Better Auth calls the person a user, and `account_id` became `user_id` in the other tables.
- `accounts` now holds the ways to sign in, one row each. The password hash moved there.
- `verifications`, a general table for one-time tokens, replaces `password_resets`. Used tokens are deleted, so there is no `used_at`.
- `sessions` stores the token itself, not a hash. The cookie is signed with a secret kept outside the database, so the token alone is not enough to sign in.
- Ended sessions are deleted, so `sessions` has no `revoked_at`.
