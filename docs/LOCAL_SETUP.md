# Local Setup Guide

## Prerequisites
- Node.js 18+ (tested on Node v22.19.0)
- npm 9+
- Access to an ERPNext instance (`http://localhost:18081` or `https://next.akuren.cloud/`)

## Configuration
1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```
2. Set `VITE_ERPNEXT_PROXY_TARGET`:
   - `https://next.akuren.cloud` (when developing against live ERPNext via Vite's local proxy)
   - `http://localhost:18081` (when running local Docker ERPNext)
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in Chrome/Edge (or use DevTools mobile device mode to test mobile viewport, camera fallback, and PWA manifest).

## Why Vite Proxy Is Used Locally
Requests to `/api/*`, `/files/*`, and `/assets/*` are proxied by Vite (`vite.config.js`) to `VITE_ERPNEXT_PROXY_TARGET`. This keeps `https://next.akuren.cloud/` completely untouched (no CORS changes needed during local development) while preserving Frappe `sid` session cookies on `localhost`.
