# Multi-stage Docker build for Backend (Node.js / Express / TypeScript)

# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci --include=dev --ignore-scripts
COPY src/ ./src/
COPY scripts/ ./scripts/
RUN npm run build

# Stage 2: Production
FROM node:22-slim AS production
WORKDIR /app
ENV NODE_ENV=production

# Install curl for container healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --only=production --ignore-scripts && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/scripts ./scripts

# Create necessary runtime directories with non-root ownership
RUN mkdir -p logs uploads images && chown -R node:node /app

USER node
EXPOSE 4016

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:4016/health || exit 1

CMD ["npm", "start"]
