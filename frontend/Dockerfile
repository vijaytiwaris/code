# Multi-stage Docker build for React Frontend (Craco / Nginx)
FROM node:22-alpine AS build

WORKDIR /app

# Enable pnpm via Corepack
RUN corepack enable && corepack prepare pnpm@9 --activate

# Ensure devDependencies (like craco) are installed during build stage
ENV NODE_ENV=development

# Copy package files (Layer caching)
COPY package.json pnpm-lock.yaml .npmrc* ./
RUN pnpm install --frozen-lockfile

# Copy application source and build cleanly
COPY . .

# Build the application
ENV NODE_ENV=production
RUN pnpm run build

# Lean production stage with Nginx
FROM nginx:alpine

# Copy compiled static assets
COPY --from=build /app/build /usr/share/nginx/html

# Copy dynamic Nginx configuration template for runtime env substitution
COPY nginx/nginx.conf.template /etc/nginx/templates/default.conf.template

# Default runtime backend proxy URL (can be overridden via Coolify runtime env)
ENV BACKEND_URL=http://backend:4016

EXPOSE 80 4015

CMD ["nginx", "-g", "daemon off;"]
