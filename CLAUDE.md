# KnowledgeHub

A web app where restaurant staff find the current, valid version of their store's knowledge (work manuals), and improve it together. Read docs/product.md before working on a feature.

## Commands

- Install: `pnpm install`
- Database (needs Docker): `pnpm db:up`, `pnpm db:down`, `pnpm db:migrate`, and `pnpm prisma <command>` for the Prisma CLI
- First super admin: `pnpm admin:create` asks for a name, email, and password
- Dev server: `pnpm dev` (port 4220, for the owner)
- Server for browser checks: `pnpm start:check` (builds, then serves on port 4230)
- Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test` (needs the database), `pnpm build`
- Format: `pnpm format` (check: `pnpm format:check`)
- Docs check: `pnpm docs:check` (links, paths, ADR index)

## Structure

- `apps/web`: the screens and the API in one Next.js app ([ADR 0001](docs/adr/0001-web-and-api-in-one-app.md)). In `src/` ([ADR 0010](docs/adr/0010-folders-in-src.md)):
  - `app/`: only `.tsx` files, and the route handlers in `api/`.
  - `actions/`: Server Actions.
  - `components/` and `lib/`: components, and small helpers for the screens.
  - `server/`: business rules and database access, without Next.js or React.
  - `validation/`: rules about input as Zod schemas, and nothing else ([ADR 0011](docs/adr/0011-zod.md)).
  - Tests sit next to the file they test, with its name: `invitations.ts` and `invitations.test.ts`. Shared helpers are in `apps/web/test/`, and functions that create test data in `apps/web/test/factories/`.
- `apps/video-compressor`: an AWS Lambda function that only compresses videos ([ADR 0002](docs/adr/0002-video-compression-on-lambda.md)).
- `apps/web` and PostgreSQL run on the owner's Mac mini ([ADR 0004](docs/adr/0004-host-on-the-mac-mini.md)).
- Add `packages/` only when both apps need the same code.

## Not decided yet

Do not decide the items under "Open" in docs/product.md and docs/architecture.md on your own, or write code that assumes an answer. Ask, then record the answer with `/write-adr`.

## Conventions

- For browser checks, start your own server on port 4230 with `pnpm start:check`, never on the owner's dev port 4220 (docs/ports.md).
- Write everything in the repository in English: code, docs, commit messages, pull requests. Talk to the owner in Japanese.
- Write the props of pages and layouts as plain types, such as `{ params: Promise<{ company: string }> }`. Do not use the global `PageProps` and `LayoutProps` of Next.js, because nothing in the file shows where they come from.
- Say "knowledge", never "manual". The app was called KnowledgeShare before; Figma file names still use it.
- Do not write code comments, not even to explain why. Put reasons in the spec or an ADR. The only exceptions are directives that tools read, and a trap that someone would otherwise break.
- Branches: `<type>/<name>` (`feature`, `bugfix`, `chore`, `docs`, `refactor`, `test`) from `develop`, with pull requests to `develop`. Merging `develop` into `main` deploys to production, and only the owner does it.
- Commits: small, one step each, so the owner can follow the work.
- Commit messages: one Conventional Commits title line. Do not mention Claude or AI in commits or pull requests.
- Choose services with a free tier that covers the use. Ask before adding anything that costs money.
- Dependency versions live in the `catalog` of pnpm-workspace.yaml.
- Show evidence when reporting work as done: the command and its result, or a screenshot.

## Workflow

Details: docs/workflow.md.

1. `/write-spec <feature>`, then implement in a fresh session.
2. `/write-adr` for technical decisions.
3. `/verify`, `/review-against-spec <feature>`, `/code-review`, and `/security-review`.
4. `/pr`. The owner merges and deletes the remote branch. After the merge, delete the local branch too.
