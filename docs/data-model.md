# Data model

The [ER diagram in Figma](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=9-2) is the source of truth for columns ([explanation](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=9-363)). `apps/web/prisma/contract.prisma` describes what is built. No tables yet.

| Group                       | Tables                                                                      |
| --------------------------- | --------------------------------------------------------------------------- |
| Users and sign-in           | `users`, `accounts`, `sessions`, `verifications`                            |
| Companies and memberships   | `companies`, `stores`, `memberships`, `invitations`                         |
| Knowledge                   | `knowledge_items`, `knowledge_versions`, `knowledge_sections`, `categories` |
| Media                       | `media_assets`, `knowledge_media`, `media_transcripts`                      |
| Requests and personal state | `knowledge_requests`, `bookmarks`, `knowledge_confirmations`                |
| Search                      | `search_chunks`                                                             |

The view `knowledge_list` joins items with the title of their valid version. Access log tables are not in this list yet.

## Rules

- `knowledge_items` keeps its ID across updates and points to the valid version. Title and description live only in `knowledge_versions`.
- One `knowledge_sections` row is one H2, including its H3 text. A new version stores every section again, changed or not.
- Any change to title, description, text, or media creates a version. A category change does not.
- Media links are in `knowledge_media`, never as URLs in the text. The app carries them over to a new version.
- Confirmed means a `knowledge_confirmations` row exists for the account and the valid version. There is no `isConfirmed` column.
- There are no tables for links between knowledge, no start date, and no key that follows a section across versions.
- A person is a row in `users`, and other tables point to it with `user_id`. `accounts` holds the ways to sign in, such as the password, as Better Auth defines it ([ADR 0007](adr/0007-better-auth.md)).
- `users`, `accounts`, `sessions`, and `verifications` follow Better Auth's official schema. `users` and `sessions` also have our own columns: `is_super_admin`, `preferred_locale`, `avatar_key` (Better Auth's `image`), and `current_membership_id`.
- `accounts` also has the six columns Better Auth needs for sign-in with other services, empty in the MVP: `access_token`, `refresh_token`, `id_token`, `access_token_expires_at`, `refresh_token_expires_at`, and `scope`.
- People who leave are soft-deleted by disabling the membership.
