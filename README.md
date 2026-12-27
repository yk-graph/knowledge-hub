# KnowledgeHub

A web app where restaurant staff search for and find the current version of their store's knowledge, and improve it together.

| Directory               | What                                       |
| ----------------------- | ------------------------------------------ |
| `apps/web`              | The screens and the API                    |
| `apps/video-compressor` | AWS Lambda function that compresses videos |

## Setup

1. Install pnpm, then run `pnpm install`. pnpm downloads the right Node.js.
2. Start Docker, then run `cp apps/web/.env.example apps/web/.env`, `pnpm db:up`, and `pnpm db:migrate`. `pnpm admin:create` makes the first account.
3. Run `pnpm dev` and open http://127.0.0.1:4220.
4. On GitHub, set `develop` as the default branch ([why](docs/workflow.md#parallel-work)).
5. Open the repository in Claude Code, trust the folder, and approve the Figma MCP server. Hooks need Claude Code 2.1.295 or later.

## Documents

- [Product](docs/product.md)
- [Workflow](docs/workflow.md)
- [All documents](docs/README.md)
