# apps/web

@AGENTS.md

The whole app except video compression: the screens and the API, in one deployment. Next.js with the App Router ([ADR 0003](../../docs/adr/0003-next-js.md)).

## Where code goes

| Path                        | What                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| `prisma/`                   | Contract (the schema) and migrations                                                          |
| `src/server/<feature>/`     | Business rules, permission checks, and database access (`knowledge`, `categories`, `members`) |
| `src/server/lib/`           | Clients for outside services: LLM gateway, R2, Lambda, mail                                   |
| `src/components/ui/`        | shadcn/ui components only                                                                     |
| `src/components/<feature>/` | Components of one feature                                                                     |
| `src/components/shared/`    | Components that several features use. No file sits directly in `src/components/`              |
| `src/app/`                  | Routes, pages, and Server Actions. They read the request, call `src/server/`, and respond     |

## Boundary between screens and rules

This keeps it possible to move the API out later ([ADR 0001](../../docs/adr/0001-web-and-api-in-one-app.md)).

- `src/server/` never imports React, Next.js, components, or anything in `src/app/`. It receives plain values, including the signed-in user, and returns plain values.
- Versions, conflicts between edits, and permissions are decided only in `src/server/`. A screen may hide a button, but the server decides.
- Only `src/server/` imports Prisma. Components and routes never do.
- Client Components never import `src/server/`.
- Tests for `src/server/` run without starting the app.

ESLint enforces the import rules (`eslint-rules/boundaries.mjs`). Never disable the rule to get past an error; move the code instead.

## Next.js

- `next dev` writes and updates `AGENTS.md`. Do not edit it by hand; commit it when it changes.
- Next.js allows one `next dev` per checkout, so `pnpm start:check` builds the app and serves it on port 4230 instead.
- Server Actions and route handlers are public endpoints, whichever page uses them. Each one checks the session itself; a check in the layout or in `src/proxy.ts` is not enough.
- Pages read data by calling `src/server/` from Server Components, not by requesting the app's own API.
