# Product

Summary of the product decisions as of 2026-12-24. Items under "Open" are not decisions.

## Purpose

Restaurant staff find current, valid knowledge quickly, and everyone helps it grow. Today new procedures are sent to a WhatsApp group, where they get buried, nobody is sure which one is current, and they are hard to search.

## Users

| Role          | Can do                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------- |
| Super admin   | Everything. The only role that adds stores and sees access logs                                   |
| Owner         | Everything a store manager can, in every store of the company                                     |
| Store manager | Manages the store's knowledge, categories, and members; approves requests; sees who has confirmed |
| Employee      | Searches, reads, confirms, and bookmarks knowledge; requests additions and changes                |

One person has one account with a membership per store (one per company for owners). Roles can differ by store, and one membership can be disabled without affecting the others.

## Rules

- **Knowledge**: the only content type. No guides or collections, and no links between items; a button searches for related knowledge instead. Every item belongs to one store.
- **Format**: Markdown with a fixed structure. H1 is the title, each H2 is one step or task stored as its own section, H3 is detail inside an H2. Photos and videos attach to an H2.
- **One valid version**: each item has exactly one valid version, and that version alone explains everything. A partial change still produces a complete new version.
- **Approval**: a request changes nothing until a store manager or higher approves it. On approval the new version is valid at once and the old one is archived. There is no start date.
- **Duplicates**: when similar knowledge exists, the author chooses between updating it and registering a separate item.
- **Confirmation**: pressing "confirmed" counts, opening does not. A new version resets everyone to unconfirmed; a category change does not. Managers must see at a glance who has not confirmed.
- **Categories**: each item has exactly one. Every store has an Uncategorized category that cannot be renamed or deleted, and items of a deleted category move there. New stores start with Uncategorized, Bar, Cashier, Kitchen, Bakery, Dishwashing, Cleaning, and Swing.
- **Archive**: clearly marked, reachable from bookmarks, never in employees' search results.
- **Search**: natural language, over registered text only, not raw transcripts.
- **Input**: video, voice, or text. AI drafts the text and the author checks it before submitting. Voice recordings are deleted once the text exists.
- **Media**: videos up to 2 minutes, compressed to 720p, stored with photos in Cloudflare R2. The author sees "processing" until compression is done.
- **View counts**: visible to anyone who can see the item. Who viewed what and when is for super admins only.
- **Sign-in**: email and password only in the MVP, with stateful sessions. Only the service introduction page is public.
- **Language**: English first. Phase 2 may add Korean, Japanese, and Spanish, so the structure must allow it.

The MVP also includes password reset, restoring archived knowledge, suspending companies whose contract ended, and adding super admins. Not in the MVP: reminders, native apps, OAuth sign-in, and copying knowledge between stores.

## Open

- Authors never write Markdown; AI and the input screen shape it (proposal).
- Access logs: no Google Analytics after sign-in, daily totals for super admins only, unlink people from logs after one year, keep logs separate from confirmations (proposals).

## Design references

- [User stories](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=4-2)
- [Permissions](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=4-312)
- [Registering, updating, and videos](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=13-2)
- [Employee phone screens](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=51-2) (draft, waiting for feedback)
