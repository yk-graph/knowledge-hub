---
paths:
  - 'apps/**'
  - 'packages/**'
---

These rules have no exceptions. Each one needs a test where it applies.

- Only the service introduction with its contact form and the privacy policy are public, along with what signing in itself needs: sign-in, password reset, and accepting an invitation. Everything else requires a signed-in session, checked on the server.
- The endpoint the video compressor reports to has no session. It checks a shared secret instead.
- Every query for knowledge, categories, media, search, and bookmarks is limited to the stores the user can access. Take the store from the session's active memberships, never trust an ID from the client alone.
- A disabled membership loses access to that store immediately. Its past authorship stays.
- Check the role on the server for every write: anyone in the store may add and edit knowledge, but only store managers, owners, and super admins see its history, restore a version, and manage categories and members. Only owners and super admins add stores, and invite or remove store managers.
- Who viewed which page and when is visible to super admins only.
- Only the person who created a draft can see, change, or publish it, whatever the role of the others.
- Archived knowledge never appears in an employee's search results.
- Call the LLM gateway only from the server. Its API key never reaches the browser or the logs.
- Issue an R2 upload URL only to a signed-in user that may post to that store, for one server-chosen key, with a short expiry. R2 and AWS keys never reach the browser.
- Never log passwords, session tokens, reset tokens, or request bodies that contain them.
