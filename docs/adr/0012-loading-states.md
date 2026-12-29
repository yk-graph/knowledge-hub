# 0012. Skeletons for pages, a layer over the screen for actions

- Status: Accepted
- Date: 2026-12-29

## Context

The pages behind the login wait for the session, the permissions, and the database. With `export const instant = false`, Next.js accepted that nothing changed on the screen until everything was ready.

The owner wants to avoid `instant` on the admin, manage, and employee pages, and to see that something is happening while the app works.

## Decision

- **Opening a page**: the page itself is not async. It shows its title at once and wraps the part that waits in `<Suspense>`, with a skeleton as the fallback. The skeletons are in `apps/web/src/components/skeletons.tsx`.
- **Layouts**: only the menu and the heading wait, each in its own `<Suspense>`. The content of the page never waits for the layout.
- **Saving, sending, logging in, and logging out**: `LoadingOverlay` covers the screen with a half-transparent black layer and a spinner. It is a native `<dialog>` opened with `showModal()`, so the browser blocks the mouse, touch, and the keyboard, also over an open dialog. It becomes visible after 150 ms, so it does not flash.
- `instant` is not used.

## Alternatives considered

| Option                                        | Why not chosen                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------ |
| The layer over the current page for links too | The current page stays until the next one is ready, which needs `instant = false`    |
| `loading.tsx`                                 | It also applies to the pages below its folder, and is not visible in the page itself |

## Consequences

- Each new page needs a skeleton that resembles it.
- The layout and the page load side by side, so a check in the layout does not protect the page. Each page checks the session and the role itself, inside the part that waits.
- A signed-out visitor receives the empty frame of a page before being sent to `/login`. Nothing from the database is in it.
