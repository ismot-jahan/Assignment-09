# RentGear

Equipment-rental platform. **Single Next.js application** — UI, API routes,
authentication, MongoDB access, Stripe payments, and image uploads all live
in this one project. There is no separate backend server.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4
- MongoDB (official driver, cached connection in `src/lib/db.ts`)
- Better Auth (`src/lib/auth.ts`, handler at `src/app/api/auth/[...all]`)
- Stripe Checkout + webhook (`src/app/api/payments/...`)
- ImgBB image upload (optional; falls back to local `public/uploads/`)

## Architecture

- **Pages/UI:** `src/app`, `src/components` (unchanged from the former client app)
- **API:** Route Handlers under `src/app/api/**`, one per former Express endpoint,
  preserving the `{ success, message, data, meta? }` response envelope
- **Business logic:** TypeScript services in `src/server/modules/**`
  (equipment, bookings, favorites, payments, users, analytics, upload),
  with zod validation schemas next to each module
- **Auth:** browser talks to `authClient` (same origin); route handlers read the
  Better Auth session cookie via `src/lib/session.ts` (`requireUser(...roles)`)
  and load the fresh role from MongoDB — no JWT forwarding needed
- **Data:** `src/lib/db.ts` — one cached `MongoClient`, same collections and
  document shapes as before (`users`, `equipment`, `bookings`, `favorites`, `payments`)

## Development

```bash
cp .env.example .env.local   # fill in MongoDB / Better Auth / Stripe values
npm install
npm run dev                  # http://localhost:3000
```

Promote a user to admin:

```bash
npm run make-admin -- you@example.com
```

Verify:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Environment variables

See `.env.example`. All secrets (`MONGODB_URI`, `BETTER_AUTH_SECRET`,
`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_CLIENT_SECRET`,
`IMGBB_API_KEY`) are server-only and never exposed to the browser.
`BETTER_AUTH_URL` is this app's own URL (used for auth callbacks and Stripe
redirects) — set it to your production domain when deploying.

## Deploying on Vercel

1. Import this repository into Vercel (framework preset: Next.js; no separate
   backend project).
2. Add every variable from `.env.example` in Project Settings → Environment
   Variables, with `BETTER_AUTH_URL` set to the production URL.
3. If Google login is used, add the production callback
   `https://<your-domain>/api/auth/callback/google` to the Google OAuth client.
4. If Stripe is used, point the webhook endpoint at
   `https://<your-domain>/api/payments/webhook` and set `STRIPE_WEBHOOK_SECRET`.
5. For durable image uploads in production, set `IMGBB_API_KEY`
   (the local `public/uploads/` fallback is ephemeral on Vercel).
6. Deploy.
