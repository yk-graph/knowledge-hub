---
paths:
  - 'apps/**'
  - 'packages/**'
---

These rules have no exceptions. Each one needs a test where it applies.

- Only the service introduction page is public, along with what signing in itself needs: sign-in, password reset, and accepting an invitation. Everything else requires a signed-in session, checked on the server.
- The endpoint the video compressor reports to has no session. It checks a shared secret instead.
- Every query for knowledge, categories, requests, media, search, bookmarks, and confirmations is limited to the stores the account can access. Take the store from the session's active memberships, never trust an ID from the client alone.
- A disabled membership loses access to that store immediately. Its past authorship stays.
- Check the role on the server for every write: only store managers, owners, and super admins approve or reject requests and manage categories and members. Only super admins add stores.
- Who viewed which page and when is visible to super admins only.
- Archived knowledge never appears in an employee's search results.
- Call the LLM gateway only from the server. Its API key never reaches the browser or the logs.
- Issue an R2 upload URL only to a signed-in account that may post to that store, for one server-chosen key, with a short expiry. R2 and AWS keys never reach the browser.
- Never log passwords, session tokens, reset tokens, or request bodies that contain them.
