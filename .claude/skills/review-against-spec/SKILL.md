---
name: review-against-spec
description: Review the current branch against its feature spec in docs/specs and report missing requirements or untested acceptance criteria.
argument-hint: '[feature-name]'
context: fork
disable-model-invocation: true
---

Review the changes on the current branch against `docs/specs/$ARGUMENTS/spec.md`. Do not edit anything.

1. Read the spec and `git diff origin/develop...HEAD`.
2. For each numbered requirement, report whether it is implemented, with the file and line as evidence.
3. For each acceptance criterion, report whether a test covers it, with the test name as evidence.
4. Check that the listed edge cases are handled.
5. Check the rules in .claude/rules/security.md that apply to the change.
6. Report only gaps that affect correctness or security. Skip style and naming.

Output a table: item, status (done / missing / partial), evidence.
