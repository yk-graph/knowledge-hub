# Architecture

## Parts

```mermaid
flowchart LR
  browser[Browser] -- Cloudflare Tunnel --> web[apps/web on the Mac mini: screens and API]
  browser -- uploads originals --> r2[(Cloudflare R2)]
  web --> db[(PostgreSQL on the Mac mini)]
  web --> r2
  web -- invitations, contact messages, and automatic replies --> resend[Resend]
  web --> llm[LLM gateway on the Mac mini]
  web -- location of the video --> lambda[apps/video-compressor on AWS Lambda]
  lambda -- reads original, writes 720p --> r2
  lambda -- done or failed --> web
```

- `apps/web` holds the screens and the API in one Next.js app ([ADR 0001](adr/0001-web-and-api-in-one-app.md), [ADR 0003](adr/0003-next-js.md)).
- Page addresses: public pages, `/admin` for super admins, `/manage/<company>/<store>` for owners and store managers, and `/<company>/<store>` for the knowledge of a store ([ADR 0009](adr/0009-page-addresses.md)).
- `apps/video-compressor` compresses videos ([ADR 0002](adr/0002-video-compression-on-lambda.md)).
- `apps/web` and PostgreSQL run on the Mac mini with Docker Compose ([ADR 0004](adr/0004-host-on-the-mac-mini.md)). When it is down, the whole app is down. Ports: [ports.md](ports.md).

## Assumptions

- A web app for phone, tablet, and laptop browsers. No native app.
- Developed by one person, on services whose free tier is enough.
- Tailwind CSS, shadcn/ui on Base UI (its default), and Lucide for the UI.
- PostgreSQL in Docker, in development and production, with Prisma 8 ([ADR 0005](adr/0005-prisma-8.md)) and pgvector for search.
- Better Auth for sign-in, with email, password, and sessions in our own database ([ADR 0007](adr/0007-better-auth.md)).
- Zod for the rules about input ([ADR 0011](adr/0011-zod.md)).
- Resend for email: invitations, messages from the contact form, and the automatic reply to their senders ([ADR 0008](adr/0008-resend.md)).
- Two environments for now, development and production, with no staging ([ADR 0006](adr/0006-no-staging-before-launch.md)).
- Cloudflare R2 for photos and videos.
- Questions by voice use the browser's Web Speech API. Voice recordings for creating knowledge use Whisper on the LLM gateway.
- AI (chat, embeddings, transcription) through the owner's LLM gateway on a Mac mini, called over its API with a key. When only the gateway is down, everything except search and AI drafts keeps working.

## Open

- How production is backed up, and where backups are copied to. Cloudflare R2 is the proposal.
- The details of opening the Mac mini to the internet safely. ADR 0004 uses Cloudflare Tunnel, as the owner's other apps do.

Record each decision with `/write-adr`, then move it out of this list.

## To do before building on it

- Video compression trial with real videos: does Mediabunny work on Lambda, how long does one video take, and does it fit the free tier.
- Transcription trial with voice recordings of up to 1 minute, made in a noisy kitchen.
- Trial of reading text in photos of paper manuals, notices, and handwritten notes with the LLM gateway's model.
- Voice input trial on a real iPhone and Android phone, in a noisy kitchen and in each language, including the translation to English.
- Search threshold trial with real knowledge and 20 to 30 likely questions.
- Time how long rewriting with AI takes on the Mac mini.
- Install Whisper on the LLM gateway.
