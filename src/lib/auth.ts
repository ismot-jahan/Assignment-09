import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { getDb } from "./db";
import { env } from "./env";

// Server-side Better Auth instance, ported from the old Express server's
// src/lib/auth.js. Same database, same user model/collections, same secret —
// existing accounts and sessions keep working. The only difference: it now
// runs inside this Next.js app (see src/app/api/auth/[...all]/route.ts)
// instead of on a separate Express process, and baseURL/trustedOrigins point
// at the app itself (same origin) instead of the old CLIENT_URL.
const isProd = env.NODE_ENV === "production";

const trustedOrigins = [
  env.BETTER_AUTH_URL,
  ...env.BETTER_AUTH_TRUSTED_ORIGINS.split(",")
    .map((o) => o.trim())
    .filter(Boolean),
];

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins,
  database: mongodbAdapter(getDb()),
  user: {
    modelName: "users",
    additionalFields: {
      // input: false = the client can never send a role (register or update-user, anywhere)
      role: { type: "string", defaultValue: "customer", input: false },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
    },
  },

  // Belt and braces: whoever creates the user (email or Google), the role is always customer
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({ data: { ...user, role: "customer" } }),
      },
    },
  },

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  socialProviders:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
      : {},

  // Password rule: uppercase + lowercase (Better Auth only checks the length)
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String(ctx.body?.password ?? "");
        if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must be 6+ characters with one uppercase and one lowercase letter",
          });
        }
      }
    }),
  },

  plugins: [
    jwt({
      jwks: { keyPairConfig: { alg: "EdDSA", crv: "Ed25519" } },
      jwt: {
        issuer: env.BETTER_AUTH_URL,
        audience: env.BETTER_AUTH_URL,
        expirationTime: "15m",
        // The role is not trusted from the JWT; route handlers read the fresh
        // role from the DB (see src/lib/session.ts), same as verifyToken did.
        definePayload: ({ user }) => ({ id: user.id, email: user.email, name: user.name }),
      },
    }),
  ],

  advanced: {
    useSecureCookies: isProd,
    // Same-origin now (no separate API domain), so the default Lax cookies
    // are correct — the old sameSite:"none" cross-origin setup is gone.
  },
});
