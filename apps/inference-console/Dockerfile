FROM node:24.21.0-bookworm-slim AS base
RUN corepack enable
WORKDIR /workspace

FROM base AS dependencies
COPY . .
RUN pnpm install --frozen-lockfile --filter @hashpass/inference-console...

FROM dependencies AS builder
ARG INFERENCE_CONSOLE_VERSION
ENV INFERENCE_CONSOLE_VERSION=${INFERENCE_CONSOLE_VERSION}
RUN pnpm --filter @hashpass/inference-console build

FROM node:24.21.0-bookworm-slim AS runner
ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME=0.0.0.0
WORKDIR /app
ARG INFERENCE_CONSOLE_VERSION
ENV INFERENCE_CONSOLE_VERSION=${INFERENCE_CONSOLE_VERSION}
RUN groupadd --system --gid 1001 nextjs && useradd --system --uid 1001 --gid nextjs nextjs
COPY --from=builder --chown=nextjs:nextjs /workspace/apps/inference-console/.next/standalone ./
COPY --from=builder --chown=nextjs:nextjs /workspace/apps/inference-console/.next/static ./apps/inference-console/.next/static
COPY --from=builder --chown=nextjs:nextjs /workspace/apps/inference-console/scripts/tailscale-loopback-proxy.mjs ./apps/inference-console/scripts/tailscale-loopback-proxy.mjs
USER nextjs
EXPOSE 3001
CMD ["node", "apps/inference-console/server.js"]
