---
paths:
  - 'docker/**'
  - '**/Dockerfile'
  - '**/compose*.yml'
  - '.github/workflows/**'
  - '**/.env.example'
---

`apps/web` and PostgreSQL run on the Mac mini ([ADR 0004](../../docs/adr/0004-host-on-the-mac-mini.md)), following the same rules as the owner's other apps there. The video compressor runs on AWS Lambda and is not part of this.

## Docker Compose

- Files in `docker/`: `compose.dev.yml` (database only) and `compose.prod.yml`, and `compose.stg.yml` once staging exists ([ADR 0006](../../docs/adr/0006-no-staging-before-launch.md)). Each has `name: knowledge-hub-<env>`.
- Every service sets `container_name: knowledge-hub-<service>-<env>` (`db` for PostgreSQL). Long-running services have `restart: unless-stopped`, a `healthcheck`, a memory limit, and json-file logging with `max-size: "10m"` and `max-file: "3"`.
- Publish ports on `127.0.0.1` only. Cloudflare Tunnel is the only way in, and the database is never added to it.
- Use the port numbers in [ports.md](../../docs/ports.md).
- PostgreSQL uses an image that includes pgvector, pinned to a major version, with the named volume `knowledge-hub-<env>-postgres-data`.
- stg and prod use `image:` only, never `build:`, with `--env-file .env.staging` or `.env.production`.
- Never suggest `docker compose down -v`.

## Images and deployment

- A push to `main` deploys to production ([deployment.md](../../docs/deployment.md)). The only other way is running the same workflow by hand to roll back.
- Build `linux/arm64` images on a GitHub-hosted arm64 runner and push them to GHCR. Never build or edit source code on the Mac mini.
- Deploy jobs run on the Mac mini's self-hosted runner and log in to GHCR with `secrets.GITHUB_TOKEN`. Never store a personal access token there.
- Run migrations before replacing the running app, and keep them compatible with the version before, so a failed migration or a rollback leaves a working app.

## Data

- Photos and videos are never stored on the Mac mini.
- Back up the production database every day and copy each backup off the Mac mini. Test a restore before the first store starts using the app.
- Commit only `.env.example`. A new setting of the app also goes into `docker/compose.prod.yml` and docs/deployment.md.
