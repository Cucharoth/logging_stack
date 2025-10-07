FROM node:20-alpine AS base

# Instalar dependencias del sistema necesarias
RUN apk add --no-cache dumb-init

# Crear usuario no-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# ===== ETAPA DE DEPENDENCIAS =====
FROM base AS deps

WORKDIR /app

# Copiar solo archivos de dependencias para aprovechar cache de Docker
COPY package*.json ./

# Instalar dependencias con configuraciones optimizadas
RUN npm ci --only=production --omit=dev --ignore-scripts && \
    npm cache clean --force

# ===== ETAPA DE BUILD =====
FROM base AS builder

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY nest-cli.json tsconfig*.json ./

# Instalar TODAS las dependencias para el build
RUN npm ci --ignore-scripts

# Copiar código fuente
COPY src/ ./src/

# Build optimizado
ENV APP_ENV=production
RUN npm run build && \
    npm prune --production

# ===== ETAPA DE PRODUCCIÓN =====
FROM base AS runner

WORKDIR /app

# Configurar variables de entorno
ENV APP_ENV=production
ENV USER_SERVICE_PORT=4002
ENV USER_SERVICE_HTTP_PORT=4402
ENV PORT=${USER_SERVICE_HTTP_PORT}

# Copiar dependencias de producción
COPY --from=deps --chown=nestjs:nodejs /app/node_modules ./node_modules

# Copiar app compilada
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./

# Cambiar a usuario no-root por seguridad
USER nestjs

# Exponer puerto de la app
EXPOSE 4002 4402

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node dist/health-check.js || exit 1

# Comando optimizado con dumb-init
CMD ["dumb-init", "node", "dist/main.js"]