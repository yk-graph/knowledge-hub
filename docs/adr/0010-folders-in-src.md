# 0010. Only screens in the app folder

- Status: Accepted
- Date: 2026-12-27

## Context

Next.js allows any file next to `page.tsx` and `layout.tsx`. A session helper and Server Actions were there, so code that is not a component was mixed with the screens.

## Decision

In `apps/web/src/`:

| Folder        | Holds                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| `app/`        | Screens (`.tsx`), and the route handlers in `api/`                                                        |
| `actions/`    | Server Actions, which connect the screens to `server/`                                                    |
| `components/` | Components                                                                                                |
| `lib/`        | Small helpers for the screens, such as `session.ts`, which redirects people who may not enter             |
| `server/`     | Business rules and database access, without Next.js or React ([ADR 0001](0001-web-and-api-in-one-app.md)) |
| `validation/` | Rules about input ([ADR 0011](0011-zod.md))                                                               |

Helpers in `lib/` that must never reach the browser import `server-only`, which makes the build fail if a Client Component uses them.

A test sits next to the file it tests, with the same name, such as `invitations.ts` and `invitations.test.ts`. What several tests share, such as the functions that create test data, is in `apps/web/utils/tests/`. There are no tests in that folder.

## Alternatives considered

| Option                                          | Why not chosen                                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Next to the page that uses them                 | Code that is not a component sits between the screens                                                  |
| Session helper and actions in `server/`         | They use Next.js for redirects and "not found", and `server/` stays free of it so the API can move out |
| A separate folder that mirrors `src/` for tests | Every move has to be made twice, and a missing test is harder to notice                                |

## Consequences

- ESLint reports a file in `app/` that is neither `.tsx` nor in `app/api/`.
- Special files of Next.js that are not `.tsx`, such as `sitemap.ts`, need an exception in that rule when the first one is added.
