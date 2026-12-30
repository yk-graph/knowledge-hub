# Product

Summary of the product decisions as of 2026-12-29. Items under "Open" are not decisions.

## Purpose

Restaurant staff find current, valid knowledge quickly, and everyone helps it grow. Today new procedures are sent to a WhatsApp group, where they get buried, nobody is sure which one is current, and they are hard to search.

## Users

| Role          | Can do                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Super admin   | Everything. The only role that creates companies and sees access logs                                                        |
| Owner         | Everything a store manager can, in every store of the company. Adds stores and invites their managers                        |
| Store manager | Manages the store's knowledge, categories, and members; sees the history of a knowledge item and restores an earlier version |
| Employee      | Searches, reads, bookmarks, adds, and edits knowledge                                                                        |

One person has one account with a membership per store (one per company for owners). Roles can differ by store, and one membership can be disabled without affecting the others.

## Rules

- **Knowledge**: how to do something, valid until it changes. No guides or collections, and no links between items; a button searches for related knowledge instead. Every item belongs to one store.
- **Posts**: news for now, such as milk running low, listed by date. Anyone in the store posts, AI improves the text, and people confirm that they have checked it. Store managers and higher see who has, and can pin a post to the top page. See the [spec](specs/posts/spec.md).
- **Format**: Markdown with a fixed structure. H1 is the title, and each H2 is one step or task stored as its own section. There are no smaller headings: a section that gets long is split in two. Photos and videos attach to an H2.
- **One valid version**: each item has exactly one valid version, and that version alone explains everything. Changing one section still produces a complete new version, and the old one is archived.
- **Editing**: anyone in the store edits knowledge section by section, and can add or delete a section. Saving takes effect at once as a new version. There is no review or approval, because it is too much work for a busy manager. Editing does not use AI: text, photos, and videos are saved as entered, in separate fields, without Markdown symbols. Managers are not notified in the MVP. There is no start date.
- **Two people editing at once**: on saving, the app compares the version the edit started from with the valid one. Changes to different sections are merged without asking. If the same section was changed or deleted, the later save is refused. The app says who changed it and when, asks the person to check with their manager, and offers a button that copies their text.
- **History**: only store managers and higher see it. It lists who created, updated, or restored each version and when. Restoring copies the old version into a new one, so every version stays. From 1024 px wide, the old and the valid version can be compared side by side.
- **Duplicates**: when similar knowledge exists, the author chooses between updating it and registering a separate item.
- **Categories**: each item has exactly one. Knowledge and posts share the categories of their store. Every store has an Uncategorized category that cannot be renamed or deleted, and items of a deleted category move there. New stores start with Uncategorized, Bar, Cashier, Kitchen, Bakery, Dishwashing, Cleaning, and Swing.
- **Archive**: clearly marked, reachable from bookmarks, never in employees' search results.
- **Search**: two ways, Ask first and Browse second. See [Finding knowledge](#finding-knowledge).
- **Creating**: anyone in the store creates knowledge from voice, photos, or text, with none of the three ahead of the others. AI drafts the text in English, whatever language is spoken or written on the paper, and the author checks it before publishing. Voice recordings are turned into text with Whisper and deleted once the text exists. Photos are read for the text in them, such as a paper manual, a notice, or a handwritten note, up to 5 at a time. Photos of things or work are not a way to start, but can be attached to a section. Neither are videos: they are attached to a section later.
- **Drafts**: a new item can be saved as a draft and published later. Editing existing knowledge has no drafts. Only the person who created a draft can see it. A version is `draft`, `active`, or `archived`.
- **Media**: videos and voice recordings are up to 1 minute, everywhere. Videos are compressed to 720p with their sound, and stored with photos in Cloudflare R2. The author sees "processing" until compression is done. Videos are not transcribed in the MVP. A weekly job deletes photos and videos that nothing uses.
- **View counts**: visible to anyone who can see the item, counted by the app's own records. Views by super admins are left out of usage numbers.
- **Access logs**: who viewed which page and when, and daily totals per page, for super admins only. A day follows the store's local time. Everything is kept in the MVP, with no way to delete it. Google Analytics is not used after sign-in.
- **Sign-in**: email and password only in the MVP, with stateful sessions. Only the service introduction, the privacy policy, and what signing in itself needs are public ([spec](specs/public-pages/spec.md)), with one exception: the title, description, and image in the link preview of a post ([ADR 0013](adr/0013-public-link-previews.md)).
- **Language**: the UI and knowledge are in English first. Only Ask accepts questions in other languages in the MVP. Phase 2 may add Korean, Japanese, and Spanish, so the structure must allow it.

## Finding knowledge

### Ask

- A question in everyday words, by voice or text, returns matching knowledge with RAG search. It searches registered text only.
- Voice: choose English, Korean, Japanese, or Spanish (English by default), speak, and see the text appear live through the browser's Web Speech API. The text can be edited, or rewritten with AI and undone. The chosen language is remembered in a cookie set by the server, for about a year. On phones without the Web Speech API, the microphone is hidden.
- A question in another language is translated to English when searching, without a separate button, and the original is shown under it. Results stay in English.
- Results are split by similarity. At or above threshold A they are "results", with a count. From B up to A they are listed below as "Might be related". Below B they are not shown. The thresholds are settings, because they will be tuned.
- When only related knowledge is found, say that there was no exact match. When nothing is found, offer to create the knowledge.
- The results page shows the question as text, without an input field.

### Browse

- A list filtered with SQL only, without AI. Conditions are URL query parameters.
- Filters: name (fuzzy), author, first and last date, and category. Author and dates mean the person who made the valid version and the date it was published, as each row shows. Linking knowledge to a [post](specs/posts/spec.md) uses the same search. Order: newest update (default), oldest update, or editor name.
- Each row shows the photo and name of the person who made the valid version, and the date it was published. People who left keep their name, with initials instead of the photo.

### Knowledge page

- Each section shows its heading, media, text, and then a "Find related knowledge" button at the bottom right. The button searches with the knowledge title and the heading, and leaves out the open item.
- Each section has an "Edit" button, and "Add a section" is at the end of the page.

The header shows the current store. People with several stores switch there.

## MVP scope

The MVP also includes [posts](specs/posts/spec.md), a [contact form](specs/public-pages/spec.md), password reset, restoring archived knowledge, suspending companies whose contract ended, and adding super admins. Not in the MVP: a demo that people can ask for, a button to confirm having read knowledge, transcribing videos, undo right after saving, reminders, native apps, OAuth sign-in, and copying knowledge between stores.

## Open

- Posts: the open questions in their [spec](specs/posts/spec.md#open-questions).
- The screen for creating knowledge: authors never write Markdown, and AI and the input screen shape it (proposal). Whether the LLM gateway's model can read text in photos is not tested yet.
- Drafts: they are stored only when the author saves (proposal).
- What the weekly job counts as unused: it leaves alone files less than a day old, and files attached to a saved draft or an old version (proposals).
- How long access logs are kept, and whether people are unlinked from old logs. To be decided within about a year of the launch.
- The values of the similarity thresholds A and B. They are set after a trial with real knowledge and questions.

## Design references

The first three may still show approval and confirmation, which were removed. This file wins.

- [User stories](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=4-2)
- [Permissions](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=4-312)
- [Registering, updating, and videos](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=13-2)
- [Employee phone screens](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=51-2)
