---
paths:
  - '**/prisma/**'
---

- The database is PostgreSQL. Models and fields are camelCase in Prisma and snake_case in the database, connected with `@map` and `@@map` (`currentVersionId` is `current_version_id`).
- The Figma ER diagram is the source of truth for tables and columns ([data-model.md](../../docs/data-model.md)). Ask before adding, removing, or renaming a table or column that differs from it.
- Never edit a migration that is merged into `develop`; create a new one. A PreToolUse hook blocks it.
- Never edit the generated client in `generated/`.
