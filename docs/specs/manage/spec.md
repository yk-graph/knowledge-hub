# Management pages for owners and store managers

## Background

A super admin creates a company and invites its owner ([super admin spec](../super-admin/spec.md)). This feature is what comes next: the invited person joins, the owner adds stores and invites managers, and managers invite staff and look after categories. The screens are in Figma, [07_ManageScreens](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=217-751), agreed on 2026-12-27.

## Goals

- An invited owner, manager, or employee joins from the link in the email.
- The owner adds stores and invites their managers without help from a super admin.
- Owners and managers invite staff, remove people who left, and keep the categories of their stores.

## Non-goals

- Reading and editing knowledge. The Knowledge item of the menu says "Coming soon".
- Cancelling an invitation, changing the role of a member, and renaming or deleting a store. Figma does not show them.
- Password reset.

## Requirements

### Joining

1. `/invitations/<token>` opens without signing in. It shows the email from the invitation, which cannot be changed.
2. A person without an account enters a name and a password of 8 to 128 characters. This creates the account, joins the company or store, and signs in.
3. A person with an account enters its password to join. One account can belong to several stores and companies.
4. A link that is expired, already used, replaced by a newer one, or unknown shows the same "This link does not work" page.
5. After joining, an owner arrives at the store list, a manager at the members of the store, and an employee at `/home`.

### First page after logging in

6. `/home` sends a person who manages one company to `/manage/<company>`. Super admins never see it, because `src/proxy.ts` sends them to `/admin/companies` first. With several companies it asks which one. For everyone else it says that knowledge is coming soon.

### Access

7. `/manage/<company>` is for the owner of the company, managers of at least one of its stores, and super admins, who can do everything an owner can. The pages of a store are for its managers, the owner, and super admins.
8. A signed-out visitor is sent to `/login`. Anyone else without access sees "not found", the same as for a company or store that does not exist.
9. Every Server Action reads the session itself, and the functions in `src/server/` check the role again for the company and store.
10. A disabled membership loses access at once.

### Stores

11. `/manage/<company>` lists stores by name with code, managers, and the status of the manager invitation. Managers see only their own stores.
12. Only the owner sees "Add a store". It asks for a name, a code, and a time zone, Vancouver by default. The code is filled in from the name until the person edits it ([code from the name](../code-from-name/spec.md)).
13. The code follows the rules in [data-model.md](../../data-model.md#ids). A code that is taken in the company, or that the app uses in its own addresses ([ADR 0009](../../adr/0009-page-addresses.md)), is refused with a message next to the field, and again by the server when the store is added.
14. Before the store is added, a second step shows the code and says that it cannot be changed later.
15. A new store starts with the categories from [product.md](../../product.md#rules). Its members page opens.

### Members

16. `/manage/<company>/<store>/members` lists managers and staff separately, with open and expired invitations among them.
17. The owner invites managers and staff. A manager invites staff only, and sees neither "Invite manager" nor buttons to remove or resend to managers.
18. An invitation is for one store and one email address, and follows the same rules as the invitation of an owner: 7 days, only a hash of the token stored, and nothing changed when the email cannot be sent.
19. "Resend" sends a new link. The earlier one stops working.
20. Inviting an address again replaces its open invitation to that store. A manager cannot replace an invitation the owner sent for a manager.
21. The owner of the company and people who are already in the store cannot be invited.
22. "Remove" asks for confirmation, then disables the membership of this store. The person's other stores and what the person wrote stay.
23. A removed person who is invited again gets the same membership back, with the role of the new invitation.
24. Dates are shown in the time zone of the store.

### Categories

25. `/manage/<company>/<store>/categories` lists the categories of the store with the number of valid knowledge items.
26. Owners and managers add, rename, and delete categories. Names have up to 40 characters and are unique in the store, ignoring capitals.
27. Uncategorized cannot be renamed or deleted.
28. Deleting asks for confirmation and says how many items move to Uncategorized. Drafts and archived knowledge move too.

### Layout

29. From 1024 px wide there is a sidebar with Stores, Knowledge, and Log out. Below that, the same menu opens from a button in a top bar.
30. Below 640 px, dialogs fill the page under the top bar.

## Acceptance criteria

- [x] Joining works with a new and with an existing account, and is refused for expired, used, and replaced links (tests in `src/server/invitations/`, browser check).
- [x] An account cannot accept an invitation sent to another address (test).
- [x] A signed-out visitor, an employee, a manager of another store, an owner of another company, and a disabled member get nothing and can change nothing (tests in `src/server/stores/`, `members/`, and `categories/`).
- [x] A manager cannot add a store, and cannot invite, resend to, or remove a manager (test).
- [x] Badly formed, taken, and reserved store codes are refused (test, browser check).
- [x] A new top-level page under `/manage/<company>/` cannot share its name with an allowed store code (test).
- [x] After a failed email, the stored invitations are unchanged (test).
- [x] Deleting a category moves its items to Uncategorized (test).
- [x] The screens match Figma at 1024 px, and work at 390 px without scrolling sideways (browser check).

## Edge cases

- Two stores are added with the same code at the same moment: the database refuses the second, and the form says the code is taken.
- Someone creates an account with the invited address while the join page is open: the form asks to reload and join with the password.
- The list changed in another window: the action is refused and asks to reload the page.
- Two invitations to the same address are sent at the same moment: they are handled one after the other, and only the last link works.

## Open questions

- The 7 days are a proposal shown on the approved screens. They are one constant in the code.
- The list of time zones covers Canada, because the first stores are there.
