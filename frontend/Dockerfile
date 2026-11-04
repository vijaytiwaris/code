# Multi-stage Docker build for React Frontend (Craco / Nginx)
FROM node:22-alpine AS build

WORKDIR /app

# Install dependencies including devDependencies (guaranteed even if NODE_ENV=production is passed)
COPY package*.json ./
RUN npm ci --include=dev --ignore-scripts

# Copy application source and build cleanly
COPY . .
RUN npm run build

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
