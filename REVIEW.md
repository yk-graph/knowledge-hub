# Review instructions

## What Important means here

- Data from one company or store can be seen or changed from another.
- A page or endpoint works without signing in, other than the ones .claude/rules/security.md allows, or the video compressor's report endpoint does not check its secret.
- A role check exists only in the UI.
- A knowledge item can end up with no valid version, or more than one.
- A change to knowledge content does not create a new version, or takes effect without approval.
- Data is lost, or a migration cannot run on existing data.

Style, naming, and refactoring suggestions are Nit at most.

## Always check

- New endpoints and server actions have a test that a user from another store is refused.
- Confirmations belong to a version, so updated knowledge is unconfirmed for everyone.

- `src/server/` in `apps/web` imports nothing from the UI or the framework.
- An original video is deleted only after both compression and transcription have finished.

## Do not report

- Anything CI enforces: formatting, lint, type errors.
- Generated files and `pnpm-lock.yaml`.
- Improvements for needs that no spec mentions.

Report at most five Nits.
