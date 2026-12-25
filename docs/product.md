# Product

Summary of the product decisions as of 2026-12-25. Items under "Open" are not decisions.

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
- **Requests**: anyone in the store can request new knowledge or a change. A change request is for the whole item, never for one section, so one approved request makes one new version. The author may describe only the part to change, and AI drafts the complete version. The app shows additions in green and removals in red, and asks to confirm removals.
- **Approval**: a request changes nothing until a store manager or higher approves it. On approval the new version is valid at once and the old one is archived. There is no start date.
- **Duplicates**: when similar knowledge exists, the author chooses between updating it and registering a separate item.
- **Confirmation**: pressing "confirmed" counts, opening does not. A new version resets everyone to unconfirmed; a category change does not. Managers must see at a glance who has not confirmed.
- **Categories**: each item has exactly one. Every store has an Uncategorized category that cannot be renamed or deleted, and items of a deleted category move there. New stores start with Uncategorized, Bar, Cashier, Kitchen, Bakery, Dishwashing, Cleaning, and Swing.
- **Archive**: clearly marked, reachable from bookmarks, never in employees' search results.
- **Search**: two ways, Ask first and Browse second. See [Finding knowledge](#finding-knowledge).
- **Input**: video, voice, or text. AI drafts the text and the author checks it before submitting. Voice recordings are deleted once the text exists.
- **Media**: videos up to 2 minutes, compressed to 720p, stored with photos in Cloudflare R2. The author sees "processing" until compression is done.
- **View counts**: visible to anyone who can see the item, counted by the app's own records. Views by super admins are left out of usage numbers.
- **Access logs**: who viewed which page and when, and daily totals per page, for super admins only. A day follows the store's local time. Logs are separate from confirmations, and Google Analytics is not used after sign-in.
- **Sign-in**: email and password only in the MVP, with stateful sessions. Only the service introduction page is public.
- **Language**: the UI and knowledge are in English first. Only Ask accepts questions in other languages in the MVP. Phase 2 may add Korean, Japanese, and Spanish, so the structure must allow it.

## Finding knowledge

### Ask

- A question in everyday words, by voice or text, returns matching knowledge with RAG search. It searches registered text only, not raw transcripts.
- Voice: choose English, Korean, Japanese, or Spanish (English by default), speak, and see the text appear live through the browser's Web Speech API. The text can be edited, or rewritten with AI and undone.
- A question in another language is translated to English when searching, without a separate button. Results stay in English.
- Results are split by similarity. At or above threshold A they are "results", with a count. From B up to A they are listed below as "Might be related". Below B they are not shown. The thresholds are settings, because they will be tuned.
- When only related knowledge is found, say that there was no exact match. When nothing is found, offer to create the knowledge.
- The results page shows the question as text, without an input field.

### Browse

- A list filtered with SQL only, without AI. Conditions are URL query parameters.
- Filters: name (fuzzy), category, and not confirmed. Order: newest update (default), oldest update, or editor name.
- Each row shows the author's photo and name and the update date. People who left keep their name, with initials instead of the photo.

### Knowledge page

- Each section shows its heading, media, text, and then a "Find related knowledge" button at the bottom right. The button searches with the knowledge title and the heading, and leaves out the open item.
- "Suggest a change" and the confirm button are side by side at the end of the page, not fixed to the screen.

The header shows the current store. People with several stores switch there.

## MVP scope

The MVP also includes password reset, restoring archived knowledge, suspending companies whose contract ended, and adding super admins. Not in the MVP: reminders, native apps, OAuth sign-in, and copying knowledge between stores.

## Open

- Authors never write Markdown; AI and the input screen shape it (proposal).
- How long access logs are kept, and whether people are unlinked from old logs. On hold.
- Ask in other languages: keep the original question under the English one, and remember the chosen language in the browser (proposals).
- On phones without the Web Speech API: hide the microphone and offer text only (proposal).
- The author shown in lists is the author of the valid version, and the update date is the day it became valid (proposal).
- The values of the similarity thresholds A and B. They are set after a trial with real knowledge and questions.

## Design references

- [User stories](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=4-2)
- [Permissions](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=4-312)
- [Registering, updating, and videos](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=13-2)
- [Employee phone screens](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=51-2)
