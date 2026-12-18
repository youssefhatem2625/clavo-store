# CLAVO Eau de Parfum — MERN Storefront + Secret Admin Console

A full **MERN** (MongoDB, Express, React, Node.js) luxury perfume landing page and WhatsApp ordering store with a completely clean public storefront (no authentication, no edit/upload buttons) and a **secret, authenticated Admin Console** that can edit every piece of content, product, image, color, comparison, promo code, and order on the site.

## Security Model

1. **Public Storefront (`/`)** — zero authentication, zero upload buttons, zero admin links, zero hardcoded promo codes in frontend JavaScript.
2. **Secret Admin URL (`/<ADMIN_ROUTE_SECRET>`)** — verified server-side with `crypto.timingSafeEqual` and rate-limited (`404` on any wrong slug). The slug is never bundled in frontend JS.
3. **Authentication** — bcrypt-hashed passwords in MongoDB, signed HS256 JWT stored in an `HttpOnly`, `SameSite=Strict` (`Secure` in production over HTTPS) cookie. Changing the password bumps `tokenVersion` and immediately revokes all other sessions.
4. **CSRF & Abuse Protection** — `X-Requested-With: CLAVO-Admin` header + Origin validation on admin mutations, `helmet` security headers & CSP, and `express-rate-limit` on gate/login/promo/order routes.
5. **Safe Media Uploads** — stored in MongoDB (`Media` collection) so uploads persist even on ephemeral cloud hosts. Real magic-byte verification allows JPEG/PNG/WebP/GIF only (rejecting SVG/HTML/JS to prevent stored XSS).

## Project Structure

- `server/` — Express API, Mongoose models, auth/CSRF/rate-limit middleware, seed script, static SPA serving.
- `client/` — Vite + React + compiled Tailwind CSS storefront and lazy-loaded Admin Console.

## Quick Local Run

1. Make sure MongoDB is running locally (or set a **MongoDB Atlas** URI in `server/.env`).
2. Install dependencies (if not already installed):
   ```bash
   npm run install:all
   ```
3. Configure `server/.env` (copy from `server/.env.example` and generate strong secrets):
   - `ADMIN_ROUTE_SECRET` — random unguessable slug (min 12 chars)
   - `JWT_SECRET` — random 64-char hex string
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — initial admin account seeded on first run
4. Build frontend & start the full server:
   ```bash
   npm run build
   npm start
   ```
   - Public storefront: `http://localhost:5000/`
   - Secret Admin Console: `http://localhost:5000/<ADMIN_ROUTE_SECRET>`

### Development Mode (Hot Reload)

Run in two terminals:
```bash
npm run dev:server
npm run dev:client
```
Open `http://localhost:5173/` (storefront) and `http://localhost:5173/<ADMIN_ROUTE_SECRET>` (admin).

## What Was Fixed From the Original Static HTML

- Removed all public photo upload buttons, `Save HTML w/ Photos`, and `Clear All Photos` controls.
- Removed duplicate Tailwind CDN + hardcoded compiled `<style>` snapshot and duplicate static DOM cards.
- Replaced Base64-in-HTML/localStorage image storage with MongoDB-backed `/api/media/:id` URLs with browser compression and immutable HTTP caching.
- Fixed XSS risks (strict React escaping, URL sanitization, `noopener,noreferrer` on external/WhatsApp links, server-side promo validation instead of exposing `CLAVO10` in client JS/placeholder).
- Persisted shopping bag & wishlist in `localStorage`, added server-side order pricing calculation & MongoDB order logging (`CLV-XXXXXX`).
- Added promo discount breakdown, remove button, checkout field validation, search empty state, accessible modal/drawer controls (`Escape` + backdrop click), clipboard fallback, SEO metadata, Open Graph tags, and favicon.
- Replaced yellow Noon-style `express` badge with configurable luxury `CLAVO Express` branding and updated Gym Splash items to unisex (`All`).

## Production Deployment

### Option A — Vercel (Recommended for fast always-available storefront)

The repo is pre-configured for Vercel via `vercel.json`, `api/index.js`, cached MongoDB connections (`server/src/config/db.js`), and root runtime dependencies.

1. In **MongoDB Atlas → Network Access**, add `0.0.0.0/0` (*Allow Access from Anywhere*) so Vercel Serverless Functions can connect.
2. Push this project to a **private** GitHub repository (never commit `server/.env` — `.gitignore` already excludes it).
3. In **Vercel → Add New Project**, import the repo and keep the detected settings from `vercel.json`:
   - Install Command: `npm install && npm --prefix client install`
   - Build Command: `npm --prefix client run build`
   - Output Directory: `client/dist`
4. Add these **Environment Variables** in Vercel Project Settings:
   - `NODE_ENV` = `production`
   - `COOKIE_SECURE` = `true`
   - `MONGODB_URI` = your MongoDB Atlas URI ending with `/clavo_store?retryWrites=true&w=majority`
   - `ADMIN_ROUTE_SECRET` = your secret random slug
   - `JWT_SECRET` = your 64-char random hex secret
   - `ADMIN_EMAIL` = your admin email
   - `ADMIN_PASSWORD` = your strong admin password
   - `CLIENT_ORIGIN` = your deployed URL (e.g. `https://your-project.vercel.app`) — optional for same-origin
5. Deploy! Your storefront is live at `/` and your secret Admin Console is at `/<ADMIN_ROUTE_SECRET>`.

> Note: On Vercel Serverless, in-memory `express-rate-limit` is best-effort per instance, and Vercel's Hobby tier is intended for non-commercial use.

### Option B — Render / Railway / Fly.io / VPS

1. **Database:** Use your **MongoDB Atlas** cluster URI in `MONGODB_URI`.
2. **Hosting:**
   - Build command: `npm run install:all && npm run build`
   - Start command: `npm start`
   - Set environment variables: `NODE_ENV=production`, `COOKIE_SECURE=true`, `MONGODB_URI`, `ADMIN_ROUTE_SECRET`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_ORIGIN`.
3. Always serve behind **HTTPS** so credentials, cookies, and admin API calls are encrypted in transit.
