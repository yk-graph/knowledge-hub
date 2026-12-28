---
paths:
  - '**/prisma/**'
  - '**/prisma.config.ts'
  - '**/src/server/**'
---

- The database is PostgreSQL, with Prisma 8 ([ADR 0005](../../docs/adr/0005-prisma-8.md)). Its API differs from Prisma 7 and most examples online, so read the `prisma-8` skill first. `pnpm install` links it from the installed version.
- Models and fields are camelCase in Prisma and snake_case in the database, connected with `@map` and `@@map` (`currentVersionId` is `current_version_id`).
- The Figma ER diagram is the source of truth for tables and columns ([data-model.md](../../docs/data-model.md)). Ask before adding, removing, or renaming a table or column that differs from it.
- Embedding columns are `pgvector.Vector(n)`, with an `hnsw` index on `vector_cosine_ops`.

## Changing tables

1. Edit the file for that area in `prisma/contract/`, such as `knowledge.prisma`. Shared parts are in `base.prisma`. A new `.prisma` file there is picked up without any setting.
2. `pnpm prisma contract emit` writes `contract.json` and `contract.d.ts`. Never edit them by hand.
3. `pnpm prisma migration plan --name <name>` writes a migration in `prisma/migrations/app/`. Read its SQL.
4. After editing its `migration.ts`, run that file with `node` from `apps/web`, which rewrites `ops.json`. Never edit `ops.json` or `migration.json`.
5. `pnpm db:migrate` applies it. Commit everything under `prisma/`, including `migrations/app/refs/db.json`.

- Never use `prisma db update` or `prisma db init`. They change the database without a migration.
- Never edit a migration that is merged into `develop`; create a new one. A PreToolUse hook blocks it.

## Views

Prisma 8 does not create views. For a view such as `knowledge_list`:

- Declare a model with `@@control(observed)`, so it can be queried but Prisma does not create a table. `external` does not work, because the check after a migration does not see views. `observed` prints schema warnings about the view, which are expected.
- Create the view with a `rawSql` step in the migration that adds the model.
- A migration that only changes the view's SQL is skipped by `db migrate` without an error. Change the view in a migration that also changes the contract, or ask.

## Tests

`pnpm test` deletes and creates the database `<name>_test` and applies every migration to it. It never touches the development database.
