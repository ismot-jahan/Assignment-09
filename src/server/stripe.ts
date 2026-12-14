import Stripe from "stripe";
import { env } from "@/lib/env";
import { ApiError } from "./errors";

let instance: Stripe | null = null;
let verifier: Stripe | null = null;

export function getStripe(): Stripe {
  if (!env.STRIPE_SECRET_KEY) throw new ApiError(500, "Stripe is not configured");
  instance ??= new Stripe(env.STRIPE_SECRET_KEY);
  return instance;
}

// Signature verification never calls the Stripe API, so the webhook works
// with only STRIPE_WEBHOOK_SECRET configured (no secret key needed).
export function getWebhookVerifier(): Stripe {
  verifier ??= new Stripe(env.STRIPE_SECRET_KEY || "sk_webhook_verification_only");
  return verifier;
}
