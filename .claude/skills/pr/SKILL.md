---
name: pr
description: Create a pull request for the current branch after running all checks and updating docs affected by the change. Use when the user asks to open, create, or submit a pull request.
argument-hint: '[base-branch]'
---

Create a pull request for the current branch. The base is `$ARGUMENTS`, or `develop` if none is given.

1. Stop and ask if the branch is `develop`, `staging`, or `main`, or if there are uncommitted changes that are not part of this work.
2. Run `pnpm format:check`, `pnpm docs:check`, and each of `pnpm lint`, `pnpm typecheck`, and `pnpm test` that exists in the root package.json. Fix failures first.
3. Read `git diff origin/<base>...HEAD` and update the docs it affects, in a separate `docs:` commit:

   | Document                      | Update when the change                                    |
   | ----------------------------- | --------------------------------------------------------- |
   | `docs/specs/<feature>/`       | Changes behavior described in a spec, or finishes tasks   |
   | `docs/adr/` (`/write-adr`)    | Chooses or changes a library, architecture, or convention |
   | `docs/architecture.md`        | Changes parts of the system, data flow, or environments   |
   | `docs/data-model.md`          | Changes tables or the rules about them                    |
   | `CLAUDE.md`, `.claude/rules/` | Changes a command, convention, or gotcha                  |

4. Push with `git push -u origin <branch>` and create the pull request with `gh pr create --base <base>`, following .github/pull_request_template.md. Title in Conventional Commits format, all in English. Under "How to verify", include what was run and its result. Do not mention Claude or AI.

   In a cloud session (`CLAUDE_CODE_REMOTE` is `true`), do not create or edit the pull request: GitHub would show it as made by an app. Push, then give the user a link that opens the form already filled in, and continue once they have created it: `https://github.com/yk-graph/knowledge-hub/compare/<base>...<branch>?quick_pull=1&title=<title>&body=<body>`, with the title and body URL-encoded.

5. Run `gh pr checks <number> --watch`. Fix failures and push again.
6. Report the URL and the CI result. Never merge; the user does.
