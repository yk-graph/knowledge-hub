# 0009. Page addresses by purpose

- Status: Accepted
- Date: 2026-12-27

## Context

The app has four kinds of pages: public ones, running the service, managing a company and its stores, and using knowledge. Employees never see the management pages. Roles can differ by store, and owners and store managers read and edit knowledge like everyone else.

## Decision

Addresses follow what a page is for, not the role of the person who opens it.

| Address                               | Pages                                                    | Who                                     |
| ------------------------------------- | -------------------------------------------------------- | --------------------------------------- |
| `/`, `/login`, and other public pages | Service introduction, and what signing in itself needs   | Everyone, without signing in            |
| `/admin/...`                          | Running the service, such as `/admin/companies`          | Super admins                            |
| `/manage/<company>/<store>/...`       | Managing a company and its stores, such as `.../members` | Owners, store managers, super admins    |
| `/<company>/<store>/...`              | Knowledge, such as `/cmarket/main-st/0001` for one item  | Everyone in the store, and super admins |

- Knowledge has one set of pages for every role. Its history and restoring a version are there too, shown only to store managers and higher.
- In `apps/web/src/app/`, pages that open without signing in are in the route group `(public)`, and all others in `(protected)`. Route groups do not change addresses. `api/` is in neither, because it has no pages.
- `<company>` and `<store>` are the codes from [data-model.md](../data-model.md#ids).

Added on 2026-12-29: `/share/<token>` is public and shows the link preview of a post ([ADR 0013](0013-public-link-previews.md)). The posts themselves are under `/<company>/<store>/posts`.

## Alternatives considered

| Option                                             | Why not chosen                                                                                            |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| One address per role, such as `/owner`             | Owners and managers share almost every page, and the address would change when someone switches stores    |
| Management inside the knowledge pages, by role     | Employees never see management, so its own address and layout make a missing permission check less likely |
| Separate knowledge pages for managers              | The same pages twice, and a link from a manager would not open for an employee                            |
| A prefix before the company code, such as `/c/...` | Nobody can tell what it means                                                                             |

## Consequences

- A company code must not be a word the app uses as the first part of an address. `createCompany` refuses the ones in `apps/web/src/validation/reserved-codes.ts`, and a test fails when a new top-level page is missing there. Because codes never change, words for likely future pages are reserved too.
- The same conflict exists for store codes under `/manage/<company>/`. It is avoided in the same way: adding a store refuses the words in `RESERVED_STORE_CODES`, the form says so, and a test fails when a new page there is missing. Decided on 2026-12-27, after this ADR was written.
- `/home` is not in the table. It has no content of its own for people who manage something: it sends each person to the right first page after logging in.
- Neither the address nor the folder decides access. The server checks the membership for the company and store on every page and action.
