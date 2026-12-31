# Documentation

| Document                           | What it covers                                        |
| ---------------------------------- | ----------------------------------------------------- |
| [product.md](product.md)           | Purpose, users, product rules, and what is still open |
| [architecture.md](architecture.md) | Technical assumptions and open technical decisions    |
| [data-model.md](data-model.md)     | Tables and the rules about them                       |
| [ports.md](ports.md)               | Port numbers for every environment                    |
| [deployment.md](deployment.md)     | How production is set up, deployed, and rolled back   |
| [workflow.md](workflow.md)         | How to build a feature, and what is left to set up    |
| [adr/](adr/README.md)              | Why technical decisions were made                     |
| [specs/](specs/README.md)          | Feature specs, written before implementation          |

## Where to put new information

| Kind of information                       | Location                         |
| ----------------------------------------- | -------------------------------- |
| Needed in every session, not in the code  | `CLAUDE.md`                      |
| A rule for some files only                | `.claude/rules/` with `paths`    |
| A repeatable procedure                    | `.claude/skills/`                |
| A rule without exceptions                 | Hooks, deny rules, ESLint, or CI |
| What a feature must do                    | `docs/specs/<feature>/spec.md`   |
| A technical decision and its reasons      | `docs/adr/`                      |
| Something reviewers should flag or ignore | `REVIEW.md`                      |
