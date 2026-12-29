# Code from the name

## Background

A company and a store each have a name, such as `C Market`, and a code, such as `c-market`, that becomes part of page addresses and knowledge IDs. Adding a store already filled in the code from the name. Creating a company did not, so the super admin had to type it. Requested by the owner on 2026-12-28, with the rules for spaces.

## Goals

- Typing the name fills in the code, for companies and for stores, by the same rules.
- One shared function makes the code, and one shared schema checks the name.

## Non-goals

- Changing the format of a code ([data-model.md](../../data-model.md#ids)), or the codes that already exist.
- Checking the spaces in other names, such as the names of people and categories.
- Suggesting another code when the one filled in is taken.

## Requirements

### Making the code

1. While the name is typed, the code is filled in from it:
   - Capitals become lowercase.
   - A space becomes a hyphen.
   - Accents are removed, and so are apostrophes.
   - Other characters a code cannot contain, such as `&` and `.`, become a hyphen. Several in a row become one, and there is none at the start or the end.
   - The code is cut to 16 characters.

   | Name                    | Code               |
   | ----------------------- | ------------------ |
   | `C Market`              | `c-market`         |
   | `Starbucks Coffee`      | `starbucks-coffee` |
   | `Café Montréal`         | `cafe-montreal`    |
   | `St. John's #2`         | `st-johns-2`       |
   | `Port Coquitlam Centre` | `port-coquitlam-c` |
   | `本店`                  | empty              |

2. The person can change the code. From then on it stays as typed when the name changes. Emptying the code, or typing the one that matches the name, makes it follow the name again.
3. When nothing can be made from the name, the code stays empty and the person types one.

### Checking the name

4. Words in a name are separated by one normal space. Two spaces in a row, a full-width space, a tab, and any other kind of space are refused, such as `Blenz  coffee`.
5. Spaces before and after the name are removed without an error.
6. The error appears next to the name when the form is sent: "Use one normal space between words. Double and full-width spaces are not allowed." The server makes this check, so it cannot be avoided.
7. The rules for the code itself stay the same, whether it was filled in or typed: the format, reserved words, and codes that are taken.

## Acceptance criteria

- [x] The names in requirement 1 give the codes in the table (test).
- [x] A code that was typed stays when the name changes, and an emptied one follows the name again (test, browser check).
- [x] Two spaces, a full-width space, and a tab inside the name of a company or a store are refused, and spaces around it are removed (test).
- [x] Creating a company and adding a store fill in the code, and show the error of requirement 6 for `Blenz  coffee` (browser check).

## Edge cases

- The name is refused for its spaces: the code is still filled in, with one hyphen, and is right once the name is corrected.
- The filled-in code is a reserved word or taken: the error next to the code asks for another one, as before.
- A long name is cut in the middle of a word: the person can shorten the code by hand.

## Open questions

None.
