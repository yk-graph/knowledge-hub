---
paths:
  - '**/prisma/**'
---

- The database is PostgreSQL, with Prisma 8 ([ADR 0005](../../docs/adr/0005-prisma-8.md)). Its API differs from Prisma 7 and most examples online, so check the documentation of the installed version.
- Models and fields are camelCase in Prisma and snake_case in the database, connected with `@map` and `@@map` (`currentVersionId` is `current_version_id`).
- The Figma ER diagram is the source of truth for tables and columns ([data-model.md](../../docs/data-model.md)). Ask before adding, removing, or renaming a table or column that differs from it.
- Never edit a migration that is merged into `develop`; create a new one. A PreToolUse hook blocks it.
- Never edit the generated client in `generated/`.
