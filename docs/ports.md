# Ports

Format `4AER`, the same as the owner's other apps on the Mac mini: app number `A` = 2 (KnowledgeHub), environment `E`, role `R`.

| Role       | prod | stg  | dev  | Claude check |
| ---------- | ---- | ---- | ---- | ------------ |
| web        | 4200 | 4210 | 4220 | 4230         |
| PostgreSQL | 4209 | 4219 | 4229 | —            |

- There is no separate API port, because the API is part of `apps/web` ([ADR 0001](adr/0001-web-and-api-in-one-app.md)).
- Every port is published on `127.0.0.1` only. Cloudflare Tunnel connects from inside the Mac mini to the web port, never to PostgreSQL.
- Claude check is for the server Claude starts for its own browser checks, so it never collides with the owner's dev server on 4220. `pnpm start:check` starts it. It uses the dev database.
- stg is reserved. It is not used until staging exists ([ADR 0006](adr/0006-no-staging-before-launch.md)).
- `E` = 4 to 9 is free for worktrees that run their own server (`42E0`).
