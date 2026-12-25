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

- Before building on it, a trial checks vector search, the `knowledge_list` view, and snake_case names with `@map`. If something essential does not work, go back to Prisma 7, which is maintained for eighteen months after the release of 8.
- It is new, so there are few examples, and libraries may not support it yet. This affects how sign-in is built.
- Prisma 8 stores migrations differently. The hook that protects merged migrations and `.claude/rules/prisma.md` are updated when the first migration exists.
