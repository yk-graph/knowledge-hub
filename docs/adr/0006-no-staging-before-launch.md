# 0006. No staging before launch

- Status: Accepted
- Date: 2026-12-25

## Context

The app is in development and no store uses it yet. One person develops it.

## Decision

Use two long-lived branches, `develop` and `main`. Changes are merged into `develop`. Once they are confirmed to work, `develop` is merged into `main`, which deploys to production on the Mac mini.

Add a `staging` branch and environment when the app is about to go into real use.

## Alternatives considered

| Option                 | Why not chosen                                                  |
| ---------------------- | --------------------------------------------------------------- |
| Staging from the start | Nobody uses the app yet, so there is nothing for it to protect. |

## Consequences

- Less to set up and run during development.
- A merge into `main` goes straight to production, so staging must exist before the first store starts.
- The staging ports in [ports.md](../ports.md) stay reserved.
