# Security guidance for KnowledgeHub

Read by the security-guidance plugin when it reviews changes. The rules themselves are in `.claude/rules/security.md`; keep both in step.

## What matters most

Several companies and stores share one database. The worst failure is a user seeing or changing data of a store it does not belong to. Treat it as high severity even when the ID is hard to guess.

## Report when a change

- Queries knowledge, categories, media, search, or bookmarks without limiting them to the stores in the session's active memberships.
- Uses a store, user, or role from the client (body, query string, form field, header) without checking it against the session.
- Loads a record by ID and returns or changes it without checking that it belongs to an allowed store.
- Adds a Server Action or route handler that does not check the session itself. A check in a layout, a page, or `src/proxy.ts` is not enough.
- Makes anything public other than the service introduction page, sign-in, password reset, and accepting an invitation.
- Checks a role only in the UI. Seeing the history, restoring a version, and managing categories and members need a store manager, owner, or super admin. Adding stores, and inviting or removing store managers, needs an owner or super admin.
- Still gives access through a disabled membership.
- Shows or changes a draft for anyone but the person who created it.
- Shows who viewed which page to anyone but a super admin, or archived knowledge in an employee's search results.
- Lets the video compressor's report endpoint work without checking its shared secret.
- Issues an R2 upload URL without checking that the user may post to the store, with a key chosen by the client, or with a long expiry.
- Sends the LLM gateway key, or R2 or AWS keys, to the browser or the logs.
- Logs passwords, session tokens, reset tokens, or request bodies that contain them.
- Renders knowledge text, text read from voice or photos, or AI output as HTML without sanitizing it.
- Builds SQL from strings, including `$queryRawUnsafe` and `$executeRawUnsafe`. Search and list filters are the likely places.
- Adds an endpoint or Server Action for store data without a test that a user from another store is refused.
