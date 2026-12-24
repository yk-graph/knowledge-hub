# Architecture

## Parts

```mermaid
flowchart LR
  browser[Browser] -- Cloudflare Tunnel --> web[apps/web on the Mac mini: screens and API]
  browser -- uploads originals --> r2[(Cloudflare R2)]
  web --> db[(PostgreSQL on the Mac mini)]
  web --> r2
  web --> llm[LLM gateway on the Mac mini]
  web -- location of the video --> lambda[apps/video-compressor on AWS Lambda]
  lambda -- reads original, writes 720p --> r2
  lambda -- done or failed --> web
```

- `apps/web` holds the screens and the API in one Next.js app ([ADR 0001](adr/0001-web-and-api-in-one-app.md), [ADR 0003](adr/0003-next-js.md)).
- `apps/video-compressor` compresses videos ([ADR 0002](adr/0002-video-compression-on-lambda.md)).
- `apps/web` and PostgreSQL run on the Mac mini with Docker Compose ([ADR 0004](adr/0004-host-on-the-mac-mini.md)). When it is down, the whole app is down. Ports: [ports.md](ports.md).

## Assumptions

- A web app for phone, tablet, and laptop browsers. No native app.
- Developed by one person, on services whose free tier is enough.
- Tailwind CSS, shadcn/ui, and Lucide for the UI.
- PostgreSQL with Prisma, and pgvector for search.
- Cloudflare R2 for photos and videos.
- AI (chat, embeddings, transcription) through the owner's LLM gateway on a Mac mini, called over its API with a key. When only the gateway is down, everything except search and AI drafts keeps working.

## Open

- Where backups are copied to. Cloudflare R2 is the proposal.

Record each decision with `/write-adr`, then move it out of this list.

## To do before building on it

- Video compression trial with real videos: does Mediabunny work on Lambda, how long does one video take, and does it fit the free tier.
- Transcription trial with videos recorded in a noisy kitchen.
- Install Whisper on the LLM gateway.
