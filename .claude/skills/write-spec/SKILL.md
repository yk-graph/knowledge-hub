---
name: write-spec
description: Interview the user and write a feature spec to docs/specs/<feature>/spec.md before implementation. Use when starting a new feature or when requirements are unclear.
argument-hint: '[feature-name]'
---

Write a spec for the feature `$ARGUMENTS`.

1. Read docs/product.md, docs/data-model.md, docs/architecture.md, and related specs and ADRs.
2. Interview the user with multiple-choice questions about everything not yet decided: scope and non-goals, which roles can do what, data, error cases, edge cases. Anything under "Open" in docs/product.md or docs/architecture.md that the feature depends on must be asked, never assumed.
3. Write `docs/specs/<feature>/spec.md` in English:

   ```markdown
   # <Feature>

   ## Background

   ## Goals

   ## Non-goals

   ## Requirements

   1. ...

   ## Acceptance criteria

   - [ ] ...

   ## Edge cases

   ## Open questions
   ```

   Number every requirement. Every acceptance criterion must be verifiable by a test, a command, or a named check in the browser.

4. If the feature needs more than one pull request, write `docs/specs/<feature>/tasks.md` with one line per pull request.
5. Move any item the interview settled out of "Open", and suggest `/write-adr` for technical decisions.
6. Summarize the spec to the user in Japanese in a few lines, including every open question. Then tell them to implement it in a fresh session.
