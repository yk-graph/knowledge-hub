# 0001. Web and API in one app

- Status: Accepted
- Date: 2026-12-24

## Context

The API could be a separate app, as in llm-gateway and local-buddies, or part of the web app. The deciding question was whether anything other than the web app will use the API.

## Decision

The screens and the API are one app, `apps/web`. Only video compression runs separately ([0002](0002-video-compression-on-lambda.md)).

Only the web app uses the API and no native app is planned, one person develops it, and running costs should be zero.

Business rules and permission checks live in `src/server/`, apart from the screens, so the API can be moved out later.

## Alternatives considered

| Option                  | Why not chosen                                                           |
| ----------------------- | ------------------------------------------------------------------------ |
| Separate `apps/api`     | A second app to deploy and maintain, with no second client that needs it |
| One app without a split | Moving the API out later would mean untangling rules from screens        |

## Consequences

- One deployment, and no client or shared types between web and API.
- `src/server/` must stay free of framework and UI imports. ESLint should enforce this.
- If a native app or another client is planned, reconsider this decision.
