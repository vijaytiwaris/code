# 📦 `npm` to `pnpm` Migration & Coolify CI/CD Guide

This guide explains how to convert this project (and any similar `frontend` + `server` Node.js project) from **`npm`** to **`pnpm`** without breaking **multi-user local development**, **Docker builds**, **GitHub Actions CI/CD**, or **Coolify deployments**.

---

## 1. Local Development Setup (Multi-User Shared PC)

In production (Docker/Coolify), each container runs as a single isolated user. However, on a **shared development machine** where multiple developers log in with different OS accounts:

### Option A: Per-User Store (Recommended — Safe & Isolated)
Each OS user gets their own `pnpm` store so permissions and caches never conflict:
- **Windows default (`C:` drive):** `C:\Users\<Username>\AppData\Local\pnpm\store`
- **Linux / macOS:** `~/.local/share/pnpm/store`

> **⚠️ Important Windows Drive Note (`D:\`, `E:\`, etc.):**
> Hard-links only work on the **same drive/partition**. If your projects are on `D:\` (e.g., `D:\project\working\silentcampus`), `pnpm` will automatically try to create `D:\.pnpm-store` at the drive root.
> On a multi-user PC, `User A` creating `D:\.pnpm-store` can cause **permission errors** for `User B`.
> **Fix:** Each user should set their own store path on `D:\` once:
> ```powershell
> pnpm config set store-dir D:\pnpm-stores\$env:USERNAME
> ```

### Option B: Shared Store Across All Users (Maximum Disk Savings)
If you want all developers on the same PC to share **one** package cache:
1. Create a shared folder (e.g., `D:\pnpm-shared-store`) and grant **Full Control / Read+Write** to all developer accounts.
2. Each user runs:
   ```powershell
   pnpm config set store-dir D:\pnpm-shared-store
   ```
*(Note: Each developer should still keep their own separate project clone folder—never share the same `node_modules` folder between two OS users.)*

### Enable `pnpm` via Corepack (Built into Node 22+)
```bash
corepack enable
corepack prepare pnpm@9.15.4 --activate
pnpm -v
```
> **Windows Note (`EPERM` on `C:\Program Files\nodejs`):** If `corepack enable` fails with `EPERM: operation not permitted` because you are not running PowerShell as Administrator, either run PowerShell **as Administrator** once, or install `pnpm` directly in user-space via:
> ```powershell
> npm install -g pnpm@9.15.4
> ```

---

## 2. Step-by-Step Project Conversion (`npm` → `pnpm`)

Run these steps for both `frontend/` and `server/` (or any sub-project):

### Step 1: Add `.npmrc` for Compatibility
Create a `.npmrc` file in `frontend/` and `server/` (and commit it to Git so Docker & CI use the same rules).

**For `frontend/.npmrc`** (Required for `react-scripts` / `@craco/craco` / older Webpack/ESLint plugins that rely on hoisted sub-dependencies):
```ini
shamefully-hoist=true
strict-peer-dependencies=false
```

**For `server/.npmrc`** (Hoists `@types/*` sub-dependencies like `@types/express-serve-static-core` so TypeScript does not fail with `TS2742`, and avoids peer-dep build failures):
```ini
shamefully-hoist=true
strict-peer-dependencies=false
```
> **Note for `pnpm` v10+ users:** `pnpm` v10 blocks postinstall build scripts by default for security. If `sharp` (or another native module) fails to load, run `pnpm approve-builds` locally and commit the generated `pnpm.onlyBuiltDependencies` config in `package.json`.

### Step 2: Convert Lockfile & Reinstall
Inside `frontend/` and `server/`:

```bash
# 1. Import existing package-lock.json into pnpm-lock.yaml (preserves exact versions)
pnpm import

# 2. Remove old npm lockfile and node_modules (IMPORTANT: prevents npm/pnpm conflicts & cleans disk space)
# PowerShell:
Remove-Item -Force package-lock.json
Remove-Item -Recurse -Force node_modules
# Bash:
# rm -rf package-lock.json node_modules

# 3. Install dependencies with pnpm
pnpm install
```

> **Cleanup Note:** After converting to `pnpm`, you should never see `package-lock.json` or `node_modules/.package-lock.json` again. If you ever want to reclaim unused space from the global store later, run `pnpm store prune`.

### Step 3: Update `package.json` Scripts (If Needed)
Check `package.json` for hardcoded `npm` or `npx` calls:
- Example in `frontend/package.json`:
  ```json
  "analyze": "pnpm run build && pnpm dlx webpack-bundle-analyzer build/static/js/*.js"
  ```
- Optionally pin the `pnpm` version in `package.json` so Corepack uses the exact same version everywhere:
  ```json
  "packageManager": "pnpm@9.15.4"
  ```

---

## 3. Update Dockerfiles (Coolify-Compatible)

Coolify often passes `NODE_ENV=production` as a Docker build argument. Always keep `ENV NODE_ENV=development` in the **builder stage** so `devDependencies` (`typescript`, `@craco/craco`, etc.) are installed, and switch to `--prod` only in the **production stage**.

### `frontend/Dockerfile`
```dockerfile
# Stage 1: Build the React application
FROM node:22-alpine AS build

WORKDIR /app

# Enable pnpm via Corepack
RUN corepack enable && corepack prepare pnpm@9 --activate

# Ensure devDependencies (like craco) are installed during build stage
ENV NODE_ENV=development

# Copy package files (Layer caching)
COPY package.json pnpm-lock.yaml .npmrc* ./
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the application
ENV NODE_ENV=production
RUN pnpm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

COPY --from=build /app/build /usr/share/nginx/html
COPY nginx/nginx.conf.template /etc/nginx/templates/default.conf.template

ENV BACKEND_URL=http://host.docker.internal:3000
EXPOSE 4002

CMD ["nginx", "-g", "daemon off;"]
```

### `server/Dockerfile`
```dockerfile
# Build stage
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

# Production stage
FROM node:22-slim AS production

RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml .npmrc* ./

# Install only production dependencies and clean pnpm store
RUN pnpm install --frozen-lockfile --prod && pnpm store prune

# Copy built application & scripts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/scripts ./scripts

# Create logs directory and set permissions
RUN mkdir -p logs && chown -R node:node logs && chown -R node:node /app

USER node

EXPOSE 4005

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4005/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

CMD ["pnpm", "start"]
```

> **Note:** `docker-compose.yml` does **not** need any changes for `pnpm`, because it only builds from `./frontend/Dockerfile` and `./server/Dockerfile` and passes runtime environment variables.

---

## 4. Update GitHub Actions CI/CD (`.github/workflows/deploy.yml`)

Update the `validate` job in `.github/workflows/deploy.yml` to set up `pnpm`, cache `pnpm-lock.yaml`, and run `pnpm install --frozen-lockfile`:

```yaml
  validate:
    name: Build & Verify
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 9

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'
          cache-dependency-path: |
            frontend/pnpm-lock.yaml
            server/pnpm-lock.yaml

      - name: Validate Server Build
        run: |
          cd server
          pnpm install --frozen-lockfile
          pnpm run build

      - name: Validate Frontend Build
        run: |
          cd frontend
          pnpm install --frozen-lockfile
          pnpm run build
```

---

## 5. Verification Checklist Before Pushing

Run these checks locally before `git push` to ensure Coolify and GitHub Actions will succeed:

1. **Clean Local Build Test:**
   ```bash
   cd server && pnpm install --frozen-lockfile && pnpm run build
   cd ../frontend && pnpm install --frozen-lockfile && pnpm run build
   ```
2. **Docker Build Test (Simulates Coolify):**
   ```bash
   docker compose build --no-cache
   ```
   Verify both `silentcampus-frontend` and `silentcampus-backend` build cleanly with exit code `0`.
3. **Coolify Dashboard Check:**
   - Ensure `NODE_ENV` and secret env vars in Coolify have **"Available at Buildtime" unchecked** (Runtime only), so `--frozen-lockfile` and `devDependencies` behave identically to your local Docker test.
4. **Lockfile Hygiene:**
   - Confirm `package-lock.json` is deleted and `pnpm-lock.yaml` + `.npmrc` are committed.
