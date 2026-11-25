# Multi-stage Docker build for Backend (Node.js / Express / TypeScript)

# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci --include=dev --ignore-scripts
COPY src/ ./src/
COPY scripts/ ./scripts/
RUN npm run build
# Prune devDependencies cleanly to leave only production modules
RUN npm prune --omit=dev --ignore-scripts

# Stage 2: Production
FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# Install curl for container healthcheck and python3 for runtime fallback
RUN apk add --no-cache curl python3

COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/scripts ./scripts

# Create necessary runtime directories with non-root ownership
RUN mkdir -p logs uploads images && chown -R node:node /app

USER node
EXPOSE 4016

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:4016/health || exit 1

CMD ["npm", "start"]
