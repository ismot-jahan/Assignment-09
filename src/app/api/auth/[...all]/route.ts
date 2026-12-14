import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureIndexes } from "@/lib/db";

// Better Auth handler (sign-in/up/out, sessions, OAuth, JWT/JWKS) —
// replaces the old Express `app.all("/api/auth/*splat", toNodeHandler(auth))`.
const handler = toNextJsHandler(auth.handler);

export async function GET(req: Request) {
  await ensureIndexes().catch(() => undefined);
  return handler.GET(req);
}

export async function POST(req: Request) {
  await ensureIndexes().catch(() => undefined);
  return handler.POST(req);
}

