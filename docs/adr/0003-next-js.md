# 0003. Next.js for the web app

- Status: Accepted
- Date: 2026-12-24

## Context

`apps/web` holds the screens and the API in one app ([0001](0001-web-and-api-in-one-app.md)) and needs a framework that covers both.

## Decision

Use Next.js with the App Router. It covers screens and API in one app, and llm-gateway and local-buddies already use it, so the screen structure of local-buddies can be a reference.

## Alternatives considered

| Option                     | Why not chosen                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| Hono with React and Vite   | Easier to move the API out later, but the setup that connects screens and API would be hand-built |
| Decide it with the hosting | Not needed to choose the framework first                                                          |

## Consequences

- The hosting must run Next.js ([0004](0004-host-on-the-mac-mini.md)).
- `src/server/` stays free of Next.js imports, so the API can still be moved out.
