# KnowledgeHub

A web app where restaurant staff search for and find the current version of their store's knowledge, and improve it together.

| Directory               | What                                       |
| ----------------------- | ------------------------------------------ |
| `apps/web`              | The screens and the API                    |
| `apps/video-compressor` | AWS Lambda function that compresses videos |

There is no app code yet, only the development setup.

## Setup

1. Install pnpm, then run `pnpm install`. pnpm downloads the right Node.js.
2. Commit the `pnpm-lock.yaml` that the first install creates. CI fails without it.
3. On GitHub, set `develop` as the default branch ([why](docs/workflow.md#parallel-work)).
4. Open the repository in Claude Code, trust the folder, and approve the Figma MCP server. Hooks need Claude Code 2.1.295 or later.

## Documents

- [Product](docs/product.md)
- [Workflow](docs/workflow.md)
- [All documents](docs/README.md)
