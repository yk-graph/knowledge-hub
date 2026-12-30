# Public pages

## Background

`/` shows only the name of the app and one sentence, without a way to log in. The owner of the app presents KnowledgeHub in person to the owner of a restaurant company, who decides about the contract. That owner then explains it to the store managers. The page has to work for both, after the presentation and without anyone there to explain it.

Agreed with the owner on 2026-12-29: the page is for owners and store managers, and contact is an email address only. Items marked "(proposal)" were not confirmed one by one.

## Goals

- An owner can look again at what KnowledgeHub does and how to start, and get in touch.
- An owner can send the page to store managers, who see what changes in their daily work.
- Everyone with an account finds the way to log in, also after forgetting the password.

## Non-goals

- Attracting new customers from search engines or ads.
- A contact form, which would need protection against spam.
- Sign-up. Accounts start with an invitation.
- Prices, and names or logos of customers (proposal). No contract is signed yet.
- Languages other than English, and Google Analytics.

## Requirements

### Service introduction

1. `/` is one page to scroll through, in English, with these parts in this order. The owner agreed to the order and the direction of the headline on 2026-12-29. The words are in Figma.

   | Part         | For            | What it says                                                                                                 |
   | ------------ | -------------- | ------------------------------------------------------------------------------------------------------------ |
   | Top          | Both           | "The know-how of your store, built by everyone.", with "Contact us" and a picture of the app over a photo    |
   | Problem      | Both           | A group chat where a new way of working gets buried, next to the same question answered in KnowledgeHub      |
   | Features     | Both           | Four tabs, each with a picture of the app: Ask, Create, Improve together, and Posts                          |
   | For owners   | Owners         | Start with one store and add others later. Each store has its own knowledge. Only invited people can sign in |
   | For managers | Store managers | Nothing to approve. See what changed and bring back an earlier version. See who checked important news       |
   | How to start | Owners         | Three steps: contact us, add your store, invite your team                                                    |
   | Questions    | Both           | Installing an app, staff who are not confident in English, mistakes, who can see the knowledge, and WhatsApp |
   | Contact      | Both           | "Contact us" and the email address                                                                           |

2. The page describes a feature only once it works in the app (proposal). Parts about later features are added with them.
3. It never promises a weekly summary, notifications, or an app from an app store, because the MVP has none.
4. Pictures of the app are shown inside the frame of a phone, and use invented stores and people, never real data. Photos are free for commercial use, and are served by the app itself. The first ones come from Unsplash.
5. The contact address is a link that opens an email. The address is a setting, `CONTACT_EMAIL`, so that it can change without changing the code. The owner chose the first one on 2026-12-30, and it is in Figma.
6. The top bar has the name and "Log in". The footer has "Privacy" and the contact address.
7. The tabs of the features can be used with a keyboard. On phones, the third tab is shortened to "Improve".
8. A link to `/` shows a title, a description, and an image in WhatsApp. They are the same for everyone, and separate from the previews of posts ([ADR 0013](../../adr/0013-public-link-previews.md)).
9. Search engines may list `/` and `/privacy`, and are told not to list any other public page.

### Logging in

10. `/login` has "Forgot your password?" and says that new accounts start with an invitation email.
11. A signed-in person who opens `/login` is sent to `/home` (proposal).

### Password reset

12. `/reset-password` asks for an email address. The answer is the same whether or not an account exists, so that nobody can find out who has one.
13. If there is an account, it gets an email with a link that works once, for 1 hour (proposal). A newer link replaces the earlier one.
14. The link asks for a new password under the same rules as when joining: 8 to 128 characters.
15. Changing the password signs the person out everywhere. They then log in with the new one.
16. An expired, used, replaced, or unknown link shows the same page, with a way to ask for a new one.
17. Requests are limited per address and per visitor, so that nobody can fill a mailbox or use up the 100 emails a day of [Resend](../../adr/0008-resend.md).

### Privacy policy

18. `/privacy` says in plain English (proposal):
    - what is stored: name, email, photo, what a person writes and uploads, which posts they checked, and which pages they opened and when
    - why it is stored, and that the record of opened pages is seen only by the people who run KnowledgeHub
    - which services receive data: Cloudflare, AWS, and Resend, and Google or Apple for speech in Ask, through the browser
    - that the title, description, and image of a shared post can be seen by anyone with the link
    - what happens when someone leaves a store, and how to ask to see, correct, or delete data
    - who is responsible for privacy, and the contact address
19. The join page links to `/privacy` before an account is created.
20. The policy must match what the app does on the day it goes live. A lawyer or another expert should read it first.

### Layout

21. All public pages work from 360 px wide without scrolling sideways, use the design tokens of the app, and can be used with a keyboard.

## Acceptance criteria

- [ ] `/` and `/privacy` open without signing in, and their HTML contains no data from the database (test).
- [ ] Every link and button on `/` leads to a working page or opens an email (browser check).
- [ ] `/` names no feature that does not work in the app (check by the owner before each release).
- [ ] `curl` without a cookie gets `og:title`, `og:description`, and `og:image` for `/` inside `<head>` (command).
- [ ] `/login`, `/reset-password`, and `/invitations/<token>` tell search engines not to list them (test).
- [ ] The reset page gives the same answer for an address with and without an account (test).
- [ ] A reset link is refused when expired, used, or replaced (test).
- [ ] After a reset, the earlier sessions and the old password no longer work (test).
- [ ] Too many reset requests are refused, and no more emails are sent (test).
- [ ] A person whose memberships are all disabled can reset the password, but still opens no store (test).
- [ ] The pages match Figma at 1024 px, and work at 360 px without scrolling sideways (browser check).

## Edge cases

- `CONTACT_EMAIL` is missing: the production build fails, so that the page never goes live without a way to get in touch.
- The reset email cannot be sent: the answer stays the same, and the error is logged on the server without the address.
- Someone is invited but has not joined yet, and asks for a reset: no email is sent, because there is no account. The page says to look for the invitation email.

## Open questions

- The name of the person or company responsible, for the privacy policy.
- The service introduction is designed in Figma, [05_PublicScreens](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeHub?node-id=299-88), agreed on 2026-12-30. Log in, password reset, and a draft of the privacy policy are on the same page and wait for the owner to agree.
- Whether the people in the photos agreed to commercial use. The Unsplash license does not cover it, so faces that can be recognized are avoided.
- How much of the app has to exist before the first deployment, which decides what requirement 2 leaves out.
