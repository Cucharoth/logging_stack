FROM node:20-alpine AS base

RUN apk add --no-cache dumb-init

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

FROM base AS deps

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production --omit=dev --ignore-scripts && \
    npm cache clean --force

FROM base AS builder

WORKDIR /app

COPY package*.json ./
COPY nest-cli.json tsconfig*.json ./

RUN npm ci --ignore-scripts

COPY src/ ./src/

ENV APP_ENV=production
RUN npm run build && \
    npm prune --production

FROM base AS runner

WORKDIR /app

ENV APP_ENV=production
ENV ORDER_SERVICE_PORT=4003
ENV ORDER_SERVICE_HTTP_PORT=4403
ENV PORT=${ORDER_SERVICE_HTTP_PORT}

COPY --from=deps --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./

USER nestjs

EXPOSE 4003 4403

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node dist/health-check.js || exit 1

CMD ["dumb-init", "node", "dist/main.js"]
