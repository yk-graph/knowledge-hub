# Super admin

## Background

Everything starts with an invitation: a super admin creates a company and invites its owner, and the owner invites the rest. Nobody can sign in yet, so this feature also adds sign-in. The screens are in Figma, [06_AdminScreens](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=1-5), agreed on 2026-12-27, with the phone screens and button sizes agreed on 2026-12-28.

## Goals

- A super admin signs in, creates a company, and invites its owner by email.
- The super admin sees which invitations are open, expired, or accepted, and sends them again.

## Non-goals

- The page where an invited owner sets a password. It is part of the [management pages](../manage/spec.md).
- Password reset, adding super admins on the screen, and the access log. Activity and Admins only say "Coming soon".
- Suspending, renaming, or deleting a company, and adding stores.
- Changing the email of an invitation that was sent to the wrong address.

## Requirements

### Sign-in

1. `/login` asks for email and password. On success it opens `/home`. A super admin never sees that page: `src/proxy.ts` sends them from `/login` and `/home` straight to `/admin/companies`. Any failure shows the same message, whether the email exists or not. The form uses `method="post"`, so the password never ends up in the URL when it is sent before the page is ready.
2. Nobody can sign up. Accounts are only created on the server.
3. Repeated attempts are limited per client address. The address comes only from the header Cloudflare sets.
4. "Log out" ends the session on the server and opens `/login`. Signing in and logging out load the next page in full, because the router keeps pages from before the session changed.
5. `pnpm admin:create` creates a super admin from a name, an email, and a password typed twice without being shown. It refuses an email that already has an account. This is how the first super admin is made.

### Access

6. Every page under `/admin` sends a signed-out visitor to `/login`, and shows "not found" to a signed-in user who is not a super admin.
7. Every function in `src/server/companies/` receives the signed-in user and refuses anyone who is not a super admin. Every Server Action reads the session itself.

### Admin pages

8. The pages match Figma at 1024 px and at 390 px. From 1024 px wide there is a sidebar with Companies, Activity, Admins, and Log out. Below that, the same menu opens from the right, with a button in the top bar.
   - Below 1024 px, the list shows the name of each company, with its owner and invitation status under it, and leaves out the code and the number of stores.
   - Below 640 px, creating a company and inviting an owner fill the page under the top bar instead of opening a dialog.
   - Buttons under input fields are 48 px high. All others are 40 px high, with a touch area of 48 px.
9. `/admin/companies` lists companies by name with code, number of stores, owner, and invitation status. Without companies it explains the first step.
10. "New company" asks for a name and a code. The code is filled in from the name ([code from the name](../code-from-name/spec.md)). It follows the rules in [data-model.md](../../data-model.md#ids) and cannot be changed later. Words the app uses in its own addresses are refused ([ADR 0009](../../adr/0009-page-addresses.md)). After creating, the company's page opens.
11. `/admin/companies/<code>` shows the owner, the invitation, and the stores.

### Invitations

12. A company without an owner has the status Not invited, Invited, or Expired. It is Joined when it has an active owner.
13. "Invite owner" sends an email with a link through Resend. The link works for 7 days. Only a hash of its token is stored.
14. "Resend invite" sends a new link to the same address. The earlier link stops working, and the 7 days start again.
15. When the email cannot be sent, nothing changes: no invitation is stored, or the earlier link keeps working. The screen says so.
16. A company with an active owner cannot be sent an invitation.
17. Dates are shown in Vancouver time, where the first stores are.

## Acceptance criteria

- [x] The right password signs in, and a wrong password and an unknown email get the same answer (test).
- [x] Sign-up is refused (test).
- [x] The rate limit holds when each request has a different made-up `X-Forwarded-For` (test).
- [x] After logging out, the old cookie no longer works (test).
- [x] `pnpm admin:create` makes an account that can sign in, and refuses an existing email (test).
- [x] A signed-out visitor and a user who is not a super admin get no company data from any page or action (tests for `src/server/companies/`, browser check for the pages).
- [x] Creating a company refuses an empty name, a badly formed code, and a code that is taken, with a message next to the field (test, browser check).
- [x] Creating a company refuses a code the app uses in its own addresses (test).
- [x] Inviting, sending again, expiry, and joining give the status in requirement 12 (test).
- [x] After a failed email, the stored invitations are unchanged (test).
- [x] The database never contains the token from the email (test).
- [x] The screens match Figma at 1024 px and at 390 px, without scrolling sideways (browser check).

## Edge cases

- Two companies are created with the same code at the same moment: the database refuses the second, and the form says the code is taken.
- The email is typed with capitals or spaces around it: it is stored in lower case without them.
- The invited person already has an account, for example as owner of another company: the invitation is sent as usual, and they join with their password.
- An owner's membership is disabled: the company has no active owner, so a new one can be invited.

## Open questions

- The 7 days are a proposal shown on the approved screens. They are one constant in the code.
- The domain that sends the email is not chosen yet. It is a setting, `MAIL_FROM`.
