# 0004. Host the app and database on the Mac mini

- Status: Accepted
- Date: 2026-12-24

## Context

The app and its PostgreSQL database need a place to run at no cost, and restaurants will pay for the app, so the terms must allow commercial use. The Mac mini at home already runs the LLM gateway and other apps behind Cloudflare Tunnel.

## Decision

Run `apps/web` and PostgreSQL on the Mac mini, the same way as llm-gateway: Docker Compose, reached only through Cloudflare Tunnel. Photos and videos stay in Cloudflare R2, and video compression stays on AWS Lambda ([0002](0002-video-compression-on-lambda.md)).

## Alternatives considered

| Option                    | What it offered, and its limits                                                                |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| Google Cloud Run and Neon | Free tiers without a ban on commercial use. Needs a card, and use over the free tier is billed |
| Netlify and Neon          | No card and no bills, but the app stops until the next month when the credits run out          |
| Vercel                    | The free plan does not allow commercial use                                                    |

## Consequences

- No added cost, and no limits from a free tier.
- When the Mac mini or its internet connection is down, the whole app is down, videos included. Earlier the plan was that videos would stay viewable.
- Backups, updates, and monitoring are the owner's work. A copy of each backup must be kept off the Mac mini, because the app and database share one machine.
- The app shares 16 GB of memory with Ollama and the other apps.
- The app is a normal container with a normal PostgreSQL, so it can move to another host later.
