# 0005. Prisma 8 for database access

- Status: Accepted
- Date: 2026-12-25

## Context

Prisma was already the planned ORM. The app stores embeddings in PostgreSQL and searches them with pgvector, so the ORM should support vector columns. Prisma 8 (8.0.1, published 2026-12-22) is a rewrite with a different API from Prisma 7, and has a pgvector extension marked Generally Available.

## Decision

Use Prisma 8 with `@prisma/orm-extension-pgvector`, on PostgreSQL in Docker both in development and in production.

There is no code yet, so starting on 8 avoids a later migration from 7.

## Alternatives considered

| Option   | Why not chosen                                                                               |
| -------- | -------------------------------------------------------------------------------------------- |
| Prisma 7 | No pgvector extension like the one in 8, and moving to 8 later would mean rewriting queries. |

## Consequences

- The trial before building on it passed on 2026-12-25, with 8.0.1 and PostgreSQL 18:

  | What                       | Result                                                                                                                             |
  | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
  | Vector search              | Works, with an `hnsw` index, sorting by cosine distance, and a maximum distance                                                    |
  | snake_case names           | Work with `@map` and `@@map`                                                                                                       |
  | The `knowledge_list` view  | Can be queried with types, but Prisma does not create views. The SQL is written by hand in a migration (`.claude/rules/prisma.md`) |
  | Relations and transactions | Work, including rollback                                                                                                           |

- If something essential turns out not to work, go back to Prisma 7, which is maintained for eighteen months after the release of 8.
- It is new, so there are few examples, and libraries may not support it yet. This affects how sign-in is built.
- The schema is in `apps/web/prisma/contract/`, one file per area. Its emitted files and the migrations are committed, and CI fails when they do not match.
