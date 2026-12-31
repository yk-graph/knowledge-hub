# syntax=docker/dockerfile:1

FROM node:24.21.0-trixie-slim AS source
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install --global pnpm@12.23.0
WORKDIR /repo
COPY . .

FROM source AS build
ARG APP_URL
ARG CONTACT_EMAIL
RUN pnpm install --frozen-lockfile --filter web
RUN BETTER_AUTH_SECRET=only-while-building pnpm --filter web build

FROM source AS deploy
RUN pnpm --filter web deploy --prod /deploy

FROM node:24.21.0-trixie-slim AS migrate
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deploy --chown=node:node /deploy ./
USER node
CMD ["node_modules/.bin/prisma", "db", "migrate"]

FROM node:24.21.0-trixie-slim AS web
ARG APP_URL
ARG CONTACT_EMAIL
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV APP_URL=$APP_URL
ENV CONTACT_EMAIL=$CONTACT_EMAIL
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /repo/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
