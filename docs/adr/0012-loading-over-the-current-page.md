# 0012. Loading over the current page

- Status: Accepted
- Date: 2026-12-29

## Context

The pages behind the login wait for the session, the permissions, and the database before they show anything, so they set `instant = false`. On a slow connection nothing changed on the screen after a link was pressed.

The owner wants the current page to stay until the next one is ready, with a half-transparent black layer and a loading animation over it, and with nothing on the page clickable.

## Decision

- `LoadingOverlay` in `apps/web/src/components/loading-overlay.tsx` covers the whole screen. It is a native `<dialog>` opened with `showModal()`, so the browser itself blocks the mouse, touch, and the keyboard, also over an open dialog or menu.
- Links to other pages use `PageLink` from `apps/web/src/components/navigation.tsx`. It opens the page inside a React transition, which keeps the current page on the screen and tells when the next one is ready.
- Saving, sending, logging in, and logging out show the same overlay.
- The page is blocked at once, but the layer becomes visible only after 150 ms, so it does not flash when the next page opens quickly.

## Alternatives considered

| Option                             | Why not chosen                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| `<Suspense>` or `loading.tsx` only | Leaves the current page at once and shows the loading state on the next one              |
| `useLinkStatus` in each link       | Lost when the link disappears, as in the phone menu, which closes when a link is pressed |

## Consequences

- Pages that wait for data keep `instant = false`. A `<Suspense>` fallback around the content of a page would end the overlay early.
- `next/link` is imported only in `navigation.tsx`. A plain `Link` still works, but shows no overlay.
- The back and forward buttons of the browser do not show the overlay.
