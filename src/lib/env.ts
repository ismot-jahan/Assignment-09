// Server-only environment access. Never import this from a client component:
// Next.js loads .env.local automatically, and nothing here is NEXT_PUBLIC_*, so
// these values are never exposed to the browser.
function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing env var: ${key} (add it to .env.local — see .env.example)`);
  return value;
}

function optional(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

export const env = {
  NODE_ENV: optional("NODE_ENV", "development"),

  MONGODB_URI: required("MONGODB_URI"),
  MONGODB_DB_NAME: optional("MONGODB_DB_NAME", "equipflow"),

  // The app's own URL (this same Next.js server now serves the auth handler,
  // the API routes, and the Stripe redirect targets).
  BETTER_AUTH_URL: optional("BETTER_AUTH_URL", "http://localhost:3000"),
  BETTER_AUTH_SECRET: required("BETTER_AUTH_SECRET"),
  BETTER_AUTH_TRUSTED_ORIGINS: optional("BETTER_AUTH_TRUSTED_ORIGINS"),

  // Optional — when empty, the feature stays off (same as the old Express server)
  GOOGLE_CLIENT_ID: optional("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: optional("GOOGLE_CLIENT_SECRET"),
  STRIPE_SECRET_KEY: optional("STRIPE_SECRET_KEY"),
  STRIPE_WEBHOOK_SECRET: optional("STRIPE_WEBHOOK_SECRET"),
  STRIPE_CURRENCY: optional("STRIPE_CURRENCY", "usd"),
  IMGBB_API_KEY: optional("IMGBB_API_KEY"),
};

export const APP_URL = env.BETTER_AUTH_URL.replace(/\/$/, "");
