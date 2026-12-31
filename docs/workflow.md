# Workflow

## Building a feature

1. **Define**: `/write-spec <feature>` interviews you and writes the spec. Read it yourself before going on.
2. **Build**: in a fresh session, `Read docs/specs/<feature>/spec.md and implement it`. One pull request per line of `tasks.md` if there is one.
3. **Check**: tests, then `/verify` to use the change in the running app.
4. **Review**: `/review-against-spec <feature>` finds missing requirements, `/code-review` finds bugs, `/security-review` finds vulnerabilities. Fix what affects correctness or security and leave the rest.
5. **Ship**: `/pr`. Merge it yourself after CI passes, then delete the branch on GitHub and locally.

| Task                  | Start at                                  |
| --------------------- | ----------------------------------------- |
| New feature           | 1                                         |
| Bug fix               | 2, with a failing test that shows the bug |
| Dependency or setting | 2, with `/write-adr` if a choice was made |
| Typo                  | 5                                         |

After correcting Claude twice on the same thing, add a line to `CLAUDE.md` or a rule. If it must never happen, use a hook, a deny rule, or CI.

## Branches and deployment

| Branch          | What it is                                                     |
| --------------- | -------------------------------------------------------------- |
| `<type>/<name>` | One change, from `develop`, merged into `develop` through a PR |
| `develop`       | Everything finished so far, checked by running it locally      |
| `main`          | Production. Merging `develop` into `main` deploys it           |

There is no `staging` branch or environment until the app is about to be used by a store ([ADR 0006](adr/0006-no-staging-before-launch.md)). How production is deployed: [deployment.md](deployment.md).

## Order of work

1. Next.js app with lint, typecheck, and tests in CI.
2. PostgreSQL with pgvector in Docker, connected with Prisma 8 ([ADR 0005](adr/0005-prisma-8.md)).
3. shadcn/ui and the design tokens from Figma, with basic components only. Components of one feature are built with that feature.
4. Better Auth for sign-in, tried with Prisma 8 ([ADR 0007](adr/0007-better-auth.md)).
5. Tables for users, stores, and knowledge.
6. Sign-in.
7. First deployment to the Mac mini, while the app is still small.
8. Browse and the knowledge page, then one feature at a time.

## What runs automatically

| When                      | What                                                               |
| ------------------------- | ------------------------------------------------------------------ |
| After Claude edits a file | Prettier formats it                                                |
| Before Claude finishes    | The docs check, `lint`, and `typecheck` must pass                  |
| Editing a migration       | Blocked if it is already merged into `develop`                     |
| Always                    | Reading `.env` files and deleting Docker volumes are denied        |
| Pull request              | CI runs format, docs, lint, typecheck, migrations, test, and build |

## Security checks

Each check can miss something, so they are used together. Tests are what protects one store's data from another, because reviews by AI do not give the same result every time.

| When                                                                        | Check                    | What it does                                                                                               | How it runs                 |
| --------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------- | --------------------------- |
| While Claude writes code                                                    | security-guidance plugin | Finds risky code in each change and has Claude fix it, using `.claude/claude-security-guidance.md`         | Automatic                   |
| With each feature                                                           | Permission tests         | Prove that a user from another store, a lower role, and a signed-out visitor are refused                   | Listed in the spec, then CI |
| Before each pull request                                                    | `/security-review`       | Reviews the changes on the branch once                                                                     | By hand                     |
| Always                                                                      | Dependabot alerts        | Reports known vulnerabilities in dependencies                                                              | Automatic                   |
| Before the first store starts, and after large changes to sign-in or access | Claude Security plugin   | Scans the whole app and suggests patches. It uses a lot of the plan's usage, so not for every pull request | `/claude-security`          |

## Parallel work

`claude --worktree <name>` gives a session its own checkout, and copies the files in `.worktreeinclude`. It branches from the default branch, so `develop` must be the default branch on GitHub. `/code-review` also compares with the default branch and reads `REVIEW.md` from it.

## Setting up the security checks

- [ ] Install the plugin once per clone: `claude plugin install security-guidance@claude-plugins-official --scope project`. Commit the line it adds to `.claude/settings.json`.
- [x] Turn on Dependabot alerts in the repository settings on GitHub.
- [ ] Before the first store starts: `claude plugin install claude-security@claude-plugins-official`, then scan the whole app. On the Pro plan, turn on Dynamic workflows in `/config` first.

## Setting up the apps

`apps/web`:

- [x] Create the Next.js app (App Router, TypeScript, Tailwind CSS, `src/`), keeping `apps/web/CLAUDE.md`.
- [x] Add the `lint`, `typecheck`, and `test` scripts to the root `package.json`. The hook and CI pick them up.
- [x] Add ESLint rules for the boundary in `apps/web/CLAUDE.md`.
- [x] Add `docker/compose.dev.yml` with PostgreSQL and pgvector, and start the same database in CI.
- [x] Add the Dockerfile, `docker/compose.prod.yml`, and a workflow that deploys `main`.
- [ ] Owner: the [first deployment](deployment.md#first-deployment).
- [ ] Before a store starts using the app: the staging branch and environment, and the daily backup with an off-site copy.
- [x] Set up shadcn/ui with the colors, text sizes, and radius from Figma, and add the basic components.
- [ ] Add the shadcn/ui skill with `npx skills add shadcn/ui`.
- [ ] Run `/run-skill-generator` once the app starts, so `/verify` knows how to launch it.
- [ ] Add `e2e/` with browser tests for sign-in, search, and editing knowledge, as those features are built.

`apps/video-compressor`:

- [ ] Do the compression trial in `docs/architecture.md` first.
- [ ] Decide how it is deployed and record it with `/write-adr`.
