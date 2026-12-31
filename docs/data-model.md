# Data model

The [ER diagram in Figma](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=9-2) is the source of truth for columns ([explanation](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=9-363)). `apps/web/prisma/contract/` describes what is built: the first three groups below, and `inquiries`. The media, personal state, and search tables, `access_logs`, and `knowledge_list` come with the features that need them.

| Group                     | Tables                                                                      |
| ------------------------- | --------------------------------------------------------------------------- |
| Users and sign-in         | `users`, `accounts`, `sessions`, `verifications`                            |
| Companies and memberships | `companies`, `stores`, `memberships`, `invitations`                         |
| Knowledge                 | `knowledge_items`, `knowledge_versions`, `knowledge_sections`, `categories` |
| Contact form              | `inquiries`                                                                 |
| Media                     | `media_assets`, `knowledge_media`                                           |
| Personal state            | `bookmarks`                                                                 |
| Search                    | `search_chunks`                                                             |
| Posts                     | `posts`, `post_checks`, `post_media`, `post_knowledge_links`                |

The view `knowledge_list` joins items with the title of their valid version. `access_logs` is in the diagram too. The tables for posts are not in the diagram yet. `knowledge_translations` is a candidate for later and is not created in the MVP.

## Rules

- `knowledge_items` keeps its ID across updates and points to the valid version. Title and description live only in `knowledge_versions`.
- One `knowledge_sections` row is one H2 and its text. A new version stores every section again, changed or not.
- `knowledge_items` and `knowledge_versions` have a `status` of `draft`, `active`, or `archived`. An item that was never published has no `current_version_id`, and its version has no `version_no` or `published_at`.
- Any change to title, description, text, or media creates a version. A category change does not.
- Media links are in `knowledge_media`, never as URLs in the text. The app carries them over to a new version.
- `knowledge_sections.section_key` identifies a section across versions, even when its heading changes. It is used to detect two people editing the same section, and to show the history of a section.
- A restored version records where it came from in `knowledge_versions.restored_from_version_id`.
- `posts` holds the title, description, text, category, author, `status`, share token, and when and by whom it was pinned. It has no versions, and no table for sections: the text is one column, `body`. `post_checks` has one row per post and person who checked it. `post_media` links to `media_assets`. `post_knowledge_links` links a post to `knowledge_items`, not to a version, with a position.
- There are no tables for links between knowledge, and no start date.
- A person is a row in `users`, and other tables point to it with `user_id`. `accounts` holds the ways to sign in, such as the password, as Better Auth defines it ([ADR 0007](adr/0007-better-auth.md)).
- `users`, `accounts`, `sessions`, and `verifications` follow Better Auth's official schema. `users` and `sessions` also have our own columns: `is_super_admin`, `preferred_locale`, `avatar_key` (Better Auth's `image`), and `current_membership_id`.
- `accounts` also has the six columns Better Auth needs for sign-in with other services, empty in the MVP: `access_token`, `refresh_token`, `id_token`, `access_token_expires_at`, `refresh_token_expires_at`, and `scope`.
- `inquiries` holds what visitors send with the contact form. It points to no other table, because the sender may have no account. `answered_at` is empty while an inquiry is new.
- People who leave are soft-deleted by disabling the membership.

## IDs

IDs that people see are short or readable. The rest are UUID version 7, stored as text ([ADR 0007](adr/0007-better-auth.md)).

| Table                                                                        | ID                                             |
| ---------------------------------------------------------------------------- | ---------------------------------------------- |
| `users`                                                                      | Nano ID, 8 characters                          |
| `accounts`, `sessions`, `verifications`, `memberships`, `invitations`        | UUID version 7                                 |
| `companies`, `stores`, `inquiries`                                           | A number counting up from 1                    |
| `categories`, `knowledge_versions`, `knowledge_sections` (and `section_key`) | Nano ID, 12 characters                         |
| `knowledge_items`                                                            | Company code, store code, and a 4-digit number |

- `companies.code` and `stores.code` are chosen freely, such as `cmarket` and `main-st`: up to 16 lowercase letters, numbers, and hyphens. A company code is unique. A store code is unique within its company.
- A code never changes once it is set, because knowledge IDs and URLs contain it. The app must refuse the change. The database does not.
- Words the app uses in its own addresses, such as `admin` for companies and `settings` for stores, cannot be codes ([ADR 0009](adr/0009-page-addresses.md)). The app refuses them. The database does not.
- A knowledge ID looks like `cmarket_main-st_0001`. The app takes the store's highest number and adds one, from 0001 to 9999. If two people create knowledge at the same moment, the database refuses the second ID and the app tries the next number.
- Knowledge that was published is archived, never deleted, so its number is not used again.

## What the database refuses

These hold even when the app has a bug. `apps/web/src/server/lib/schema.test.ts` tests the main ones.

- Two `active` versions of one item, or an `active` item without a current version.
- A current, base, or restored version that belongs to another item.
- A published version without `version_no` and `published_at`, or a draft with them.
- An item in another store's category, or two default categories in one store.
- A membership or invitation whose store belongs to another company.
- An owner with a store, or a manager or employee without one. A super admin invitation has no company.
- A code or a knowledge ID in the wrong format, or a code that is already taken.
- Two memberships of one person in the same store, or two as owner of the same company.
