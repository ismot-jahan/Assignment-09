import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { ensureIndexes } from "@/lib/db";
import { getWebhookVerifier } from "@/server/stripe";
import * as service from "@/server/modules/payments/payments.service";

// Stripe webhook — needs the raw body + signature, no session auth.
// (Formerly mounted in Express app.js before express.json() with express.raw.)
export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  if (!signature || !env.STRIPE_WEBHOOK_SECRET) {
    return new NextResponse("Missing signature or webhook secret", { status: 400 });
  }

  const rawBody = await req.text();

  let event;
  try {
    event = getWebhookVerifier().webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  try {
    await ensureIndexes();
    await service.handleStripeEvent(event);
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook handler failed:", err);
    return new NextResponse("Webhook handler failed", { status: 500 }); // 500 makes Stripe retry
  }
}


