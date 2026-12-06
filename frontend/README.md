# KindBites frontend

KindBites connects food donors with NGOs and volunteers who request, collect, and distribute donations.

## Local development

1. Install Node.js 22.13 or newer.
2. Start the KindBites API on port 3000 from the companion server repository.
3. In this directory, run `npm ci` and `npm run dev`.
4. Open the URL printed by Vite. The development server proxies `/api` to `http://localhost:3000` so the browser can use the session cookie.

Copy `.env.example` to `.env.local` to set a different API proxy target. Use the matching version of the API for missed-pickup filtering and the active request status on donation cards.

## Checks

- `npm run lint` checks application and configuration code.
- `npm test` checks authentication, routing decisions, query caching, and donation workflow contracts with a mocked API.
- `npm run build` creates the production bundle in `dist/`.

## Hosting

Serve `dist/` over HTTPS. Route `/api/*` to the KindBites server before applying the frontend fallback. Return `index.html` for client routes such as `/ngo/dashboard` so direct links and refreshes work. Keep the frontend and API behind the same public origin to use the server's existing HttpOnly, Secure, SameSite=Lax cookie in production. Start the API with `NODE_ENV=production`.

For a separately hosted API on the same site, set `VITE_API_BASE_URL` at build time, including the `/api` suffix, and set `FRONTEND_ORIGIN` on the API to the exact frontend origin.

For a live smoke test, use a dedicated test database and separate donor, NGO, and volunteer accounts. Check registration, reload, role redirects, profile edits, and logout. Then create a donation, request it, approve it, record collection, and record distribution. Check both the donor and requester history. Repeat for rejected, cancelled, and missed pickups.

## Vercel deployment

Create a Vercel project from KindBites Client and set **Root Directory** to `frontend`. Use the Vite preset and Node.js 22.x. Deploy the companion Express API as a Node service over HTTPS with `NODE_ENV=production`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `JWT_SECRET`. The database must have the KindBites tables, functions, and private `donation-images` bucket used by the API.

Set `KINDBITES_API_ORIGIN` in the Vercel Preview and Production environments to the API's HTTPS origin, such as `https://api.example.com`, with no `/api` suffix. Leave `VITE_API_BASE_URL` unset for this setup. Vercel forwards browser requests under `/api` to Express so the session cookie stays on the frontend origin, and serves the app for direct links such as `/ngo/dashboard`.

Use a staging API and dedicated Supabase data for the first preview. Verify sign-in, reload, logout, and the full donation flow with image uploads. Confirm account throttling and error monitoring for the chosen API host. The Express upload flow accepts up to five 5 MiB images per request. Keep Express on a Node host with room for that request size or redesign uploads before moving the API to Vercel Functions.
