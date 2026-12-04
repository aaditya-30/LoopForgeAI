# Deployment Guide — LoopForge AI

LoopForge AI runs as a split production architecture across four managed services:

1. **PostgreSQL**: Neon or Supabase
2. **Redis**: Upstash Redis (`rediss://...`)
3. **Backend API**: Render Web Service (`server/`, Express + TypeScript + Prisma)
4. **Frontend**: Vercel (`client/`, Next.js 15 + NextAuth v5)

> **Important:** Free-tier limits (compute hours, sleep/cold-start timeouts, connection limits, storage, and monthly command quotas) change over time. **Verify the current free-tier limits directly on Neon/Supabase, Upstash, Render, and Vercel before deploying.**

---

## Step 1: PostgreSQL Database (Neon or Supabase)

LoopForge AI's Prisma schema (`server/prisma/schema.prisma`) uses both:
- `DATABASE_URL`: Pooled connection string for runtime queries.
- `DIRECT_URL`: Direct (non-pooled) connection string for `prisma migrate deploy`.

### Option A: Neon
1. Create a project in Neon and copy both connection strings from the **Connection Details** panel:
   - **Pooled connection** (`-pooler` hostname, `?sslmode=require`) -> `DATABASE_URL`
   - **Direct connection** (non-pooler hostname, `?sslmode=require`) -> `DIRECT_URL`

### Option B: Supabase
1. Create a project in Supabase and go to **Project Settings -> Database**.
2. Copy:
   - **Transaction / Session Pooler** URI (port `6543`, with `?pgbouncer=true&sslmode=require`) -> `DATABASE_URL`
   - **Direct Connection** URI (port `5432`, with `?sslmode=require`) -> `DIRECT_URL`

### Apply Migrations & Seed
From `server` (using your production `DATABASE_URL` and `DIRECT_URL`):
```bash
npx prisma migrate deploy
npm run db:seed
```
*(Note: Render's `startCommand` in `render.yaml` also runs `npx prisma migrate deploy` automatically on boot; seeding is a one-time manual step.)*

---

## Step 2: Redis Cache & Rate Limiting (Upstash)

1. Create a Redis database in the **Upstash** console (choose the region closest to your Render region).
2. Copy the **TLS Redis URL** (`rediss://default:<password>@<endpoint>.upstash.io:6379`) -> `REDIS_URL`.
3. Note: If `REDIS_URL` is omitted or Upstash is temporarily unreachable, the backend automatically falls back to in-memory rate limiting and direct PostgreSQL queries without crashing.

---

## Step 3: Backend API (Render Web Service)

Generate a strong shared secret first (32+ bytes, reused on both Render and Vercel):
```bash
openssl rand -base64 32
```

### Option A: Render Blueprint (`render.yaml`)
1. Push your repository to GitHub.
2. In Render, click **New -> Blueprint** and select your repository. Render detects `render.yaml` (`rootDir: server`, `healthCheckPath: /health`).
3. Fill in the prompted environment variables:
   - `DATABASE_URL` (pooled Postgres URI)
   - `DIRECT_URL` (direct Postgres URI)
   - `REDIS_URL` (Upstash `rediss://...` URI)
   - `NEXTAUTH_SECRET` (same secret you will set on Vercel)
   - `AI_PROVIDER` (`mock` or `gemini`)
   - `GEMINI_API_KEY` (required only if `AI_PROVIDER=gemini`)
   - `FRONTEND_URL` (temporary placeholder initially, then update to your exact `https://<app>.vercel.app` URL after Step 4)

### Option B: Docker Web Service (`server/Dockerfile`)
1. In Render, click **New -> Web Service** -> select **Docker**.
2. Set **Root Directory** to `server` (and Dockerfile path to `Dockerfile`).
3. Set **Health Check Path** to `/health`.
4. Add the environment variables listed above (`PORT=3001`, `NODE_ENV=production`, `DATABASE_URL`, `DIRECT_URL`, `REDIS_URL`, `NEXTAUTH_SECRET`, `AI_PROVIDER`, `GEMINI_API_KEY`, `FRONTEND_URL`).
5. After deployment, run `npx prisma migrate deploy && npm run db:seed` against the database (or via the Render Shell if using Docker `CMD ["node", "dist/index.js"]`).

Verify the backend health endpoint:
```bash
curl https://<your-render-service>.onrender.com/health
```
Expected response: HTTP `200` with `"database": "connected"` and `"redis": "connected"`.

---

## Step 4: Frontend (Vercel)

1. In Vercel, click **Add New -> Project** and import your GitHub repository.
2. Set **Root Directory** to `client`. Vercel automatically detects Next.js 15 (`client/vercel.json`).
3. Configure **Environment Variables** for Production (and Preview if desired):
   - `NEXTAUTH_URL` = `https://<your-vercel-domain>.vercel.app`
   - `NEXTAUTH_SECRET` = `<exact same secret configured on Render>`
   - `NEXT_PUBLIC_API_URL` = `https://<your-render-service>.onrender.com`
4. Click **Deploy**.
5. **Final CORS Sync:** Copy your deployed Vercel URL (e.g., `https://loopforge-ai.vercel.app`, with no trailing slash), update `FRONTEND_URL` in Render to match it, and trigger a Render redeploy/restart so CORS allows browser requests from Vercel.
