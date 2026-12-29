# Posts

## Background

Managers and staff send short news to a WhatsApp group, such as something that happened in the kitchen, or milk that is running low. People who work every day keep up. Someone who works once a week has to scroll through everything, and news gets buried. Managers used to write a weekly summary by hand, but it was too much work and stopped.

A post is news for now, listed by date. [Knowledge](../../product.md#rules) is how to do something, valid until it changes. Posts were agreed with the owner on 2026-12-29 and are part of the MVP.

## Goals

- Everyone in a store can post news in a few moments, by typing or speaking.
- Someone who was away finds what they have not read yet.
- Store managers see who has checked a post.
- A link to a post in WhatsApp shows what it is about.

## Non-goals

- A weekly summary written by AI. A store has about 5 to 10 posts a week, so people can read them all.
- RAG search. Ask does not search posts.
- Checking for similar posts, replies, and notifications.
- Pictures drawn by AI for the link preview.

## Requirements

### Writing

1. Employees, store managers, owners, and super admins can post in the stores they can open. A post belongs to one store.
2. Text is required. Photos and videos are optional, up to 10 in total per post, because posts in WhatsApp often have 5 or 6 photos. The limits for media in [product.md](../../product.md#rules) apply. The text is one field, not divided into sections like knowledge. It is plain text with line breaks, without Markdown, and is shown as it was entered.
3. Text is typed or spoken. Speech is recorded for up to 1 minute and turned into text with Whisper, as in creating knowledge, because posts can get long. The recording is deleted once the text exists.
4. AI always improves the text before it is published. From it, AI also writes a title and a description of up to 80 characters, and suggests a category.
5. The author sees the text, title, description, and link preview, and can change any of the words before publishing. The result is in English, like knowledge.
6. The form asks authors to leave out names and other personal details, and says that the title and description can be seen without signing in.
7. When the AI does not answer, the author can publish the text as written, with a title they type. Urgent news must not wait for the AI.
8. Each post has one category, Uncategorized when none is chosen. Categories are the store's own and shared with knowledge. There are none for posts only or knowledge only. The categories page counts both, and says how many of each move when one is deleted.

### Links to knowledge

9. When writing or editing, the author can add links to knowledge that helps, as many as needed. They are shown under the text as references, never inside it.
10. The author finds the knowledge with the same filters as [Browse](../../product.md#browse): name, author, dates, and category, among the `active` knowledge of the same store. The search is the one Browse uses, built into the form, not a second one.
11. A link points to the knowledge item, so it always opens the valid version. Knowledge that was archived later stays in the list, marked as archived, as with bookmarks.

### Status

12. A post is a `draft`, `active`, or `archived`, with the same meaning as for knowledge. It is never deleted from the database.
13. Only the author sees a draft.
14. The author can edit a post. The author, store managers, and higher can archive it. Editing does not create versions, and keeps the checks.
15. An archived post leaves the list and the pinned posts on the top page.

### List and page

16. The list always opens with pictures. A button switches to a plain list. The choice is not remembered, but stays while moving through pages of the same list.
17. In the view with pictures, every post shows its link preview image, whether it has photos or not. Its photos and videos are on the page of the post.
18. Filters: category, first and last date of posting, and keyword. The keyword is matched with SQL `ILIKE` against the title and text. Dates follow the store's time zone.
19. There are 20 posts per page, newest first. The only other order is oldest first.
20. Filters, order, page, and view are URL query parameters, as in Browse.
21. A post the person has not checked is marked as such.

### Checking and pinning

22. Each published post has a button to say "I have checked this". Opening the post does not count as checking it.
23. Only store managers and higher see who has checked a post, and who has not. Employees do not, even for their own posts.
24. Store managers and higher can pin a post. It stays on the store's top page for everyone until one of them unpins it, also after a person has checked it.

### Link preview

25. A published post has a link to share, `/share/<token>`, with a token that is hard to guess. A button shares it through WhatsApp.
26. The link gives its title, description, and image without signing in, and nothing else ([ADR 0013](../../adr/0013-public-link-previews.md)). Text, photos, videos, links to knowledge, author, and checks need sign-in and access to the store.
27. The image is made by the app from a fixed design with the title, category, and store name. It never contains a photo from the post.
28. A signed-in person with access to the store who opens the link arrives at the post. Someone who is signed out can log in and then arrives at the post.
29. The link of an archived post shows a general message without its title, description, or image. Search engines are told not to list any of these links.

## Acceptance criteria

- [ ] Each of the four roles can post. A signed-out visitor, a member of another store, and a disabled member can neither read nor change anything (tests).
- [ ] A post without text, or with more than 10 photos and videos, is refused (test).
- [ ] With the AI unavailable, a post can still be published (test, browser check).
- [ ] Another person cannot open a draft, whatever their role (test).
- [ ] An employee gets no data about who checked a post, also as its author, in any response from the server (test).
- [ ] A post keeps several links to knowledge in their order, refuses the same one twice, and refuses drafts and knowledge of another store (test).
- [ ] After the knowledge is updated, the link opens the new version (test).
- [ ] An employee cannot pin or unpin, or archive someone else's post (test).
- [ ] Filters by category, date, and keyword work together, and `%` and `_` in a keyword are searched as they are (test).
- [ ] A post made at 23:30 in the store's time zone is found under that date (test).
- [ ] 21 posts fill two pages, without one missing or shown twice, in both orders (test).
- [ ] The list opens with pictures again after leaving it in the plain view (browser check).
- [ ] The view with pictures shows the link preview image of every post, with and without photos (browser check).
- [ ] An archived post is gone from the list and the top page (test).
- [ ] Deleting a category moves its posts to Uncategorized (test).
- [ ] `curl` with a WhatsApp user agent and no cookie gets `og:title`, `og:description`, `og:url`, and `og:image` inside `<head>`, and no text of the post (command).
- [ ] The preview image is at least 300 px wide and under 600 KB (command).
- [ ] The link of an archived post contains nothing from the post (test).
- [ ] After logging in from a link, the post opens. An address outside the app is refused as the page to return to (test).
- [ ] The preview appears in WhatsApp on a real iPhone and a real Android phone (check by the owner).

## Edge cases

- The title or description is changed after the link was sent: messages already sent may keep the old preview, because WhatsApp made it when the link was sent.
- A link is forwarded outside the store: people there see the three public parts, but not the post.
- A pinned post is archived: it is unpinned.
- A video is still being compressed: the post shows "processing" in its place.
- Someone leaves the store: their posts stay, and the name is shown as for knowledge.

## Open questions

- The screens are drawn in Figma ([posts](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=51-2), rows 9 and 10, and [the shared link](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=1-4)) and wait for the owner's confirmation. In the proposal, pinned posts are a small box above the microphone in Ask, and Posts is a third tab next to Ask and Browse.
