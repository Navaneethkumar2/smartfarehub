# SmartFareHub — Full-stack

- `client/` — React (Vite) frontend, reuses the original `styles.css` and logo
- `server/` — Node.js + Express REST API, JWT auth, MySQL (`mysql2`)
- `smartfarehub/` — the original static HTML site (kept for reference)

## Run
1. `npm run install:all`
2. In `server/.env` set `DB_PASSWORD` (copy from `.env.example`).
3. `npm run db:setup`  (creates database `smartfarehub`, tables, seeds catalog + demo user)
4. Run both with auto-reload: `npm run dev`  (API on :5000 via nodemon, site on :5173)

Demo login: `demo@smartfarehub.com` / `Demo@123`
