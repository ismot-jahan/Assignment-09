import { ObjectId } from "mongodb";
import type Stripe from "stripe";
import { collections } from "@/lib/db";
import { env, APP_URL } from "@/lib/env";
import { getStripe } from "../../stripe";
import { ApiError } from "../../errors";
import { BOOKING_HOLD_MINUTES, CHECKOUT_SESSION_MINUTES, OBJECT_ID_RE } from "../../constants";
import { toObjectId } from "../../objectId";
import { todayISO } from "../../rental";
import { assertAvailable } from "../bookings/bookings.service";
import type { SessionUser } from "@/lib/session";

export async function createCheckoutSession(user: SessionUser, bookingId: string) {
  const _id = toObjectId(bookingId);
  const bookingsCol = collections.bookings();

  const booking = await bookingsCol.findOne({ _id, customerId: user.id });
  if (!booking) throw new ApiError(404, "Booking not found");
  if (booking.paymentStatus === "paid") throw new ApiError(409, "This booking has already been paid");
  if (booking.bookingStatus !== "pending") throw new ApiError(400, "Only pending bookings can be paid");
  if (booking.startDate < todayISO()) throw new ApiError(400, "Start date has passed, create a new booking");

  const equipment = await collections
    .equipment()
    .findOne({ _id: toObjectId(booking.equipmentId as string), status: "approved" });
  if (!equipment) throw new ApiError(400, "Equipment is no longer available");

  // Extend the hold, then re-check availability (to avoid race conditions)
  const previousHold = booking.holdExpiresAt as Date | undefined;
  await bookingsCol.updateOne(
    { _id },
    { $set: { holdExpiresAt: new Date(Date.now() + BOOKING_HOLD_MINUTES * 60_000) } }
  );
  try {
    await assertAvailable(
      booking.equipmentId as string,
      equipment.quantity as number,
      booking.startDate as string,
      booking.endDate as string,
      booking.quantity as number,
      _id
    );
  } catch (err) {
    await bookingsCol.updateOne(
      { _id },
      previousHold ? { $set: { holdExpiresAt: previousHold } } : { $unset: { holdExpiresAt: "" } }
    );
    throw err;
  }

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    customer_email: booking.customerEmail as string,
    client_reference_id: bookingId,
    metadata: { bookingId },
    payment_intent_data: { metadata: { bookingId } },
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_SESSION_MINUTES * 60,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: env.STRIPE_CURRENCY,
          unit_amount: Math.round((booking.totalAmount as number) * 100),
          product_data: {
            name: booking.equipmentName as string,
            description: `${booking.startDate} to ${booking.endDate} · Qty ${booking.quantity}`,
            ...(booking.equipmentImage ? { images: [booking.equipmentImage as string] } : {}),
          },
        },
      },
    ],
    success_url: `${APP_URL}/payment/success?booking_id=${bookingId}`,
    cancel_url: `${APP_URL}/payment/cancel?booking_id=${bookingId}`,
  });
  if (!session.url) throw new ApiError(502, "Failed to get the Stripe checkout URL");

  await bookingsCol.updateOne(
    { _id },
    { $set: { stripeSessionId: session.id, paymentStatus: "unpaid", updatedAt: new Date() } }
  );
  return { url: session.url };
}

export const listMyPayments = (customerId: string) =>
  collections.payments().find({ customerId }).sort({ createdAt: -1 }).toArray();

// ---------------- Webhook ----------------

async function markPaid(session: Stripe.Checkout.Session, eventId: string) {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId || !OBJECT_ID_RE.test(bookingId)) return;

  const _id = new ObjectId(bookingId);
  const booking = await collections.bookings().findOne({ _id });
  if (!booking) return;

  // Check that Stripe's amount matches ours
  if (session.amount_total !== Math.round((booking.totalAmount as number) * 100)) {
    console.error(`⚠️ Amount mismatch for booking ${bookingId}`);
    return;
  }
  if (booking.bookingStatus === "cancelled") {
    console.warn(`⚠️ Cancelled booking ${bookingId} got paid. Manual refund required.`);
  }

  const now = new Date();
  const paymentIntentId =
    typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);

  // Conditional update: no change if already paid (safe for duplicate events)
  await collections.bookings().updateOne(
    { _id, paymentStatus: { $ne: "paid" } },
    {
      $set: {
        paymentStatus: "paid",
        paidAt: now,
        stripeSessionId: session.id,
        updatedAt: now,
        ...(booking.bookingStatus === "pending" && { bookingStatus: "confirmed" }),
      },
      $unset: { holdExpiresAt: "" },
    }
  );

  // Unique stripeSessionId index + upsert = no duplicate payment records
  await collections.payments().updateOne(
    { stripeSessionId: session.id },
    {
      $setOnInsert: {
        bookingId,
        customerId: booking.customerId,
        ownerId: booking.ownerId,
        equipmentId: booking.equipmentId,
        amount: (session.amount_total ?? 0) / 100,
        currency: session.currency ?? env.STRIPE_CURRENCY,
        status: "paid", // kept for the existing frontend contract
        paymentStatus: "paid",
        transactionId: paymentIntentId ?? session.id,
        stripeSessionId: session.id,
        paymentIntentId,
        stripePaymentIntentId: paymentIntentId, // legacy alias
        eventId,
        createdAt: now,
      },
    },
    { upsert: true }
  );
}

async function markSessionFailed(session: Stripe.Checkout.Session, status: string) {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId || !OBJECT_ID_RE.test(bookingId)) return;

  // Only for this session (ignore older sessions)
  await collections.bookings().updateOne(
    { _id: new ObjectId(bookingId), stripeSessionId: session.id, paymentStatus: { $ne: "paid" } },
    { $set: { paymentStatus: status, updatedAt: new Date() } }
  );
}

// A refund issued from the Stripe dashboard (or by us) marks the records refunded
async function markRefunded(intentId: string) {
  const payment = await collections
    .payments()
    .findOne({ $or: [{ paymentIntentId: intentId }, { stripePaymentIntentId: intentId }] });
  if (!payment || payment.paymentStatus === "refunded") return; // idempotent

  const now = new Date();
  await collections.payments().updateOne(
    { _id: payment._id, paymentStatus: { $ne: "refunded" } },
    { $set: { status: "refunded", paymentStatus: "refunded", refundedAt: now, updatedAt: now } }
  );
  await collections.bookings().updateOne(
    { _id: new ObjectId(payment.bookingId as string) },
    { $set: { paymentStatus: "refunded", updatedAt: now } }
  );
}

export async function handleStripeEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === "paid") await markPaid(session, event.id);
      break;
    }
    case "checkout.session.expired":
      await markSessionFailed(event.data.object as Stripe.Checkout.Session, "expired");
      break;
    case "checkout.session.async_payment_failed":
      await markSessionFailed(event.data.object as Stripe.Checkout.Session, "failed");
      break;
    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      // Ignore partial refunds — only a fully refunded charge flips the records
      if (!charge.refunded || charge.amount_refunded < charge.amount) break;
      const intentId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      if (intentId) await markRefunded(intentId);
      break;
    }
    default:
      break;
  }
}
