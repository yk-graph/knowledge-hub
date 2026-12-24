# Workflow

## Building a feature

1. **Define**: `/write-spec <feature>` interviews you and writes the spec. Read it yourself before going on.
2. **Build**: in a fresh session, `Read docs/specs/<feature>/spec.md and implement it`. One pull request per line of `tasks.md` if there is one.
3. **Check**: tests, then `/verify` to use the change in the running app.
4. **Review**: `/review-against-spec <feature>` finds missing requirements, `/code-review` finds bugs. Fix what affects correctness and leave the rest.
5. **Ship**: `/pr`. Merge it yourself after CI passes.

| Task                  | Start at                                  |
| --------------------- | ----------------------------------------- |
| New feature           | 1                                         |
| Bug fix               | 2, with a failing test that shows the bug |
| Dependency or setting | 2, with `/write-adr` if a choice was made |
| Typo                  | 5                                         |

After correcting Claude twice on the same thing, add a line to `CLAUDE.md` or a rule. If it must never happen, use a hook, a deny rule, or CI.

## What runs automatically

| When                      | What                                                                             |
| ------------------------- | -------------------------------------------------------------------------------- |
| After Claude edits a file | Prettier formats it                                                              |
| Before Claude finishes    | The docs check, and `lint` and `typecheck` once they exist, must pass            |
| Editing a migration       | Blocked if it is already merged into `develop`                                   |
| Always                    | Reading `.env` files and deleting Docker volumes are denied                      |
| Pull request              | CI runs format, docs, lint, typecheck, and test (the last three once they exist) |

## Parallel work

`claude --worktree <name>` gives a session its own checkout, and copies the files in `.worktreeinclude`. It branches from the default branch, so `develop` must be the default branch on GitHub. `/code-review` also compares with the default branch and reads `REVIEW.md` from it.

## Setting up the apps

`apps/web`:

- [ ] Create the Next.js app (App Router, TypeScript, Tailwind CSS, `src/`), keeping `apps/web/CLAUDE.md`.
- [ ] Add the `lint`, `typecheck`, and `test` scripts to the root `package.json`. The hook and CI pick them up.
- [ ] Add ESLint rules for the boundary in `apps/web/CLAUDE.md`.
- [ ] Add `docker/compose.dev.yml` with PostgreSQL and pgvector, and the same database as a CI service when tests need it.
- [ ] Before the first deployment: Dockerfile, `docker/compose.stg.yml` and `docker/compose.prod.yml`, deploy workflows, tunnel hostnames, and the daily backup with an off-site copy.
- [ ] Add the shadcn/ui skill with `npx skills add shadcn/ui`.
- [ ] Run `/run-skill-generator` once the app starts, so `/verify` knows how to launch it.
- [ ] Add `e2e/` with browser tests for sign-in, search, and approving a request, as those features are built.

`apps/video-compressor`:

- [ ] Do the compression trial in `docs/architecture.md` first.
- [ ] Decide how it is deployed and record it with `/write-adr`.
