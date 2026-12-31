# Deployment

How production runs on the Mac mini, and what the owner sets up once. Background: [ADR 0004](adr/0004-host-on-the-mac-mini.md). Ports: [ports.md](ports.md). It follows the setup of llm-gateway on the same machine.

```mermaid
flowchart LR
  push[Merge develop into main] --> build[GitHub builds the images] --> runner[Runner on the Mac mini]
  runner --> migrate[Migrate the database] --> web[Replace the app]
  visitor[Browser] -- Cloudflare Tunnel --> web
  web --> db[(PostgreSQL)]
```

| Part       | How it runs                                                                                                          |
| ---------- | -------------------------------------------------------------------------------------------------------------------- |
| App        | Image `knowledge-hub-web`, `127.0.0.1:4200`, served as `https://knowledge-hub.yk-graph.com`                          |
| PostgreSQL | `127.0.0.1:4209`, never added to the tunnel. Data is in the volume `knowledge-hub-prod-postgres-data`                |
| Migrations | Image `knowledge-hub-migrate`, which runs once and exits. It also holds the command that creates super admins        |
| Images     | Built by `.github/workflows/deploy-production.yml` for `linux/arm64`, kept in GHCR as `sha-<short sha>` and `latest` |

The site is open to everyone from the first deployment, without Cloudflare Access. Everything behind the login still needs an invitation. The owner decided this on 2026-12-30. A domain of its own is bought only when the app is really used commercially.

## Settings

Two repository variables on GitHub (Settings → Secrets and variables → Actions → Variables). They become part of the image, because the service introduction is built ahead of time. After changing one, run the deployment of the newest `main` again with "Re-run all jobs".

| Variable        | Value                                  |
| --------------- | -------------------------------------- |
| `APP_URL`       | `https://knowledge-hub.yk-graph.com`   |
| `CONTACT_EMAIL` | The address that gets contact messages |

The rest is in `~/server/srv/knowledge-hub/.env.production` on the Mac mini, and is never committed:

| Variable             | Value                                                                             |
| -------------------- | --------------------------------------------------------------------------------- |
| `POSTGRES_PASSWORD`  | Output of `openssl rand -hex 24`. Letters and digits only, as it is part of a URL |
| `BETTER_AUTH_SECRET` | Output of `openssl rand -base64 32`. Changing it signs everyone out               |
| `RESEND_API_KEY`     | A key from Resend with sending access for `yk-graph.com`                          |
| `MAIL_FROM`          | `KnowledgeHub <noreply@yk-graph.com>`                                             |

PostgreSQL reads its password only when the volume is created. Changing it later also needs `ALTER USER` in the database.

## First deployment

The owner does these once, in this order.

1. **Files on the Mac mini**: `git clone https://github.com/yk-graph/knowledge-hub.git ~/server/srv/knowledge-hub`, then create `.env.production` there and run `chmod 600 .env.production`.
2. **Variables on GitHub**: add the two above.
3. **Runner**: a runner belongs to one repository, so the one of llm-gateway cannot be used. Add a second one in its own folder (Settings → Actions → Runners → New self-hosted runner, macOS, ARM64) with the extra label `knowledge-hub`, and install it as a service as the user `tatsuya`.
4. **Tunnel**: in the Cloudflare dashboard, add the public hostname `knowledge-hub.yk-graph.com` with the service `http://localhost:4200` to the tunnel of the Mac mini.
5. **Deploy**: merge `develop` into `main`, and watch "Deploy production" in the Actions tab.
6. **First account**:

   ```sh
   cd ~/server/srv/knowledge-hub
   docker compose -f docker/compose.prod.yml --env-file .env.production run --rm migrate node scripts/create-super-admin.ts
   ```

7. **Check**: open the site on a phone without Wi-Fi, sign in, send an invitation to another address, and send a contact message.

## Rollback

Run "Deploy production" by hand from the Actions tab with the `sha-<short sha>` of an earlier commit on `main`. The build is skipped. Migrations are not undone, so each one has to work with the version before it.

## When a deployment fails

- A failed migration stops the job while the earlier app keeps running.
- If the new app does not become healthy, the job prints its last 100 log lines. Roll back as above.
- Never run `docker compose down -v`. It deletes the database.
