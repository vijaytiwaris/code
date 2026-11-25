# Isolated Sandboxed Code Execution Container
FROM node:22-alpine

WORKDIR /sandbox

# Install Python 3, C++ compiler (g++), and curl for healthchecks
RUN apk add --no-cache python3 g++ curl

# Copy zero-dependency execution server
COPY server.js ./server.js

# Create unprivileged non-root sandbox user
RUN adduser -D -u 1001 -s /sbin/nologin sandbox && \
    chown -R sandbox:sandbox /sandbox

USER sandbox

EXPOSE 4017

HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:4017/health || exit 1

CMD ["node", "server.js"]
