---
name: write-adr
description: Record a technical decision as an Architecture Decision Record in docs/adr. Use when a library, architecture, or convention is chosen or changed.
argument-hint: '[decision-title]'
---

Record the decision `$ARGUMENTS` as an ADR.

1. Find the next number in docs/adr/README.md.
2. Copy docs/adr/0000-template.md to `docs/adr/NNNN-<kebab-case-title>.md` and fill in every section in English. Write only reasons the user gave or confirmed. If a reason is your own guess, ask before writing it.
3. If the decision replaces an earlier ADR, set the old one's status to `Superseded by [NNNN](NNNN-title.md)` and leave its content as it is.
4. Add the ADR to the table in docs/adr/README.md.
5. Update CLAUDE.md, docs/architecture.md, or docs/product.md if the decision changes what they say.
6. Report the decision, the reason, and the consequences to the user in two or three lines of Japanese, and ask whether they match the intent.
