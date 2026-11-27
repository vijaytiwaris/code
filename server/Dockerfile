# Multi-stage Docker build for Backend (Node.js / Express / TypeScript)

# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app

# Enable pnpm via Corepack
RUN corepack enable && corepack prepare pnpm@9 --activate

# Ensure devDependencies (like TypeScript) are installed even if Coolify passes NODE_ENV=production
ENV NODE_ENV=development

# Copy package files
COPY package.json pnpm-lock.yaml .npmrc* tsconfig.json ./

# Install all dependencies including devDependencies needed to build
RUN pnpm install --frozen-lockfile

# Copy source code
COPY src/ ./src/
COPY scripts/ ./scripts/

# Build the application
RUN pnpm run build

# Stage 2: Production
FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# Install curl for container healthcheck and python3 for runtime fallback
RUN apk add --no-cache curl python3
RUN corepack enable && corepack prepare pnpm@9 --activate

# Copy package files
COPY package.json pnpm-lock.yaml .npmrc* ./

# Install only production dependencies and clean pnpm store
RUN pnpm install --frozen-lockfile --prod && pnpm store prune

# Copy built application & scripts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/scripts ./scripts

# Create necessary runtime directories with non-root ownership
RUN mkdir -p logs uploads images && chown -R node:node /app

USER node
EXPOSE 4016

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:4016/health || exit 1

CMD ["pnpm", "start"]
