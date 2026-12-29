# 0013. Link previews of posts are public

- Status: Accepted
- Date: 2026-12-29

## Context

Everything in the app needs sign-in, and only the service introduction is public. The owner wants a link to a [post](../specs/posts/spec.md) in WhatsApp to show what it is about. WhatsApp reads the page without signing in, so whatever is in the preview is public to anyone with the link.

## Decision

- The title, description, and preview image of a published post are an exception. They are served without sign-in at `/share/<token>`. Nothing else of the post is.
- The token is random, at least 21 characters, and unrelated to the ID of the post. The pages are marked `noindex`.
- The image is made with `ImageResponse` from `next/og`, from a fixed design with the title, category, and store name.
- Sizes follow [WhatsApp's documentation](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/): an image under 600 KB and at least 300 px wide, and a description of about 80 characters.

## Alternatives considered

| Option                                 | Why not chosen                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The same general preview for all posts | Nothing becomes public, but nobody can tell from the message what the post is about               |
| Previews at the address of the post    | The pages of a store would need a public part, which makes a missing permission check more likely |
| An image drawn by AI                   | The LLM gateway has no model for it, and text in drawn images is often wrong                      |
| A photo from the post as the image     | Photos can show people and the inside of the store, and would become public                       |

## Consequences

- Authors must be told that the title and description are public, and the AI is instructed to leave out personal details.
- The function behind `/share` returns only the public parts, so the page cannot leak the rest by mistake.
- The tags must be in the `<head>` of the first response. The skeletons of [ADR 0012](0012-loading-states.md) are not used on this page.
- `share` becomes a reserved company code ([ADR 0009](0009-page-addresses.md)).
- Previews in messages that were already sent cannot be taken back.
