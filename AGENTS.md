# AGENTS.md

Frontend for **RentGear**, an equipment-rental platform.

- Next.js 16.4 (App Router, Turbopack) + React 19 + Tailwind CSS v4 + TypeScript (strict). Single package; all source under `src/`, import alias `@/*` → `src/*`.
- Frontend only: no API routes, no server actions, no middleware. All data/auth goes to an external Express + Better Auth server at `NEXT_PUBLIC_API_URL` — that backend is **not in this repo**.
- `README.md` is untouched create-next-app boilerplate, and git history is a single create-next-app commit with almost all of `src/` still untracked — neither the README nor `git diff` describes this app.

## Commands

- `npm run dev` — dev server; `npm run build` / `npm run start` — production.
- `npm run lint` — ESLint flat config (`eslint.config.mjs`, eslint-config-next). There is **no typecheck script**: use `npx tsc --noEmit`. There is **no test suite** and no CI.
- No Prettier/formatter config — match the surrounding style; don't introduce mass reformats.
- Verify in order: `npm run lint` → `npx tsc --noEmit` → `npm run build` (`next build` also typechecks). All three currently pass — a failure is your regression unless proven otherwise.

## Environment

- `.env.local` exists but is gitignored (invisible to `git status`/`git diff`): `NEXT_PUBLIC_API_URL` (backend base URL — read by `src/lib/api.ts` and `src/lib/auth-client.ts`) and `NEXT_PUBLIC_APP_URL` (absolute frontend URL used by the login `callbackURL`). **`NEXT_PUBLIC_API_URL` is a placeholder (`http://localhost:5000`) — align it with the real backend before running.**

## Architecture

- **Data flow:** component → `useAsync` (`src/hooks/useAsync.ts`; there is no react-query/SWR) → `src/services/*.service.ts` → `src/lib/api.ts` (fetch wrapper: Bearer JWT from better-auth `authClient.token()`, cached 10 min in memory, `credentials: "include"`). New endpoints belong in `src/services/` as `/api/...` paths, not inline fetches.
- **Auth/roles:** better-auth React client in `src/lib/auth-client.ts` (with `jwtClient` plugin). Roles `customer | owner | admin`, enforced by `<AuthGuard roles={…}>` in layouts (`dashboard/*`, `(protected)`, `payment`). `getDashboardPath(role)` → `/dashboard/{role}`; `useAuth()` is the session hook (also exposes `refetch` for updating the session user). In `inferAdditionalFields`, a field without explicit `required: false` becomes a **required** argument of `authClient.signUp.email()`.
- **Payments:** `BookingModal` and the customer My Rentals page create a checkout session via `paymentService.createCheckoutSession` and navigate the browser to the returned external URL; return pages are `/payment/success` and `/payment/cancel`.
- **Forms:** react-hook-form + `zodResolver`, schemas in `src/lib/validations/` (zod v4). Toasts via `sonner` (`Toaster` mounted in `src/app/layout.tsx`).
- **UI components:** shadcn/ui-style, hand-written in `src/components/ui/` (no shadcn CLI was used) — follow the existing files when adding one. There is no charting library: `src/components/dashboard/MonthlyChart.tsx` is a hand-rolled CSS bar chart.
- **Styling:** Tailwind v4 — no `tailwind.config`; theme lives in `src/app/globals.css` (`@import "tailwindcss"` + `@theme inline`, holding the shadcn tokens, the `brand-*` palette, and `--font-sans` → next/font's `--font-sans-brand`), CSS compiled by the `@tailwindcss/turbopack` rule in `next.config.ts`. Config also sets `cacheComponents: true` and `partialPrefetching: true`. The app is light-only; `brand-*` utilities (`bg-brand-navy`, `text-brand-orange`, …) resolve from the theme.

## Next.js 16 gotchas (enforced by build/lint)

- `cacheComponents: true`: `new Date()` / `Date.now()` inside a **server** component's render fails `next build` ("unstable value while prerendering") — hoist to module scope (see `Footer.tsx`) or render client-side.
- `react-hooks/immutability` forbids `window.location.href = …` — navigate with `window.location.assign(url)` (see `BookingModal.tsx`).
