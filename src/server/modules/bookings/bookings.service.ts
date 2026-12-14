import type { ObjectId } from "mongodb";
import { collections } from "@/lib/db";
import { getStripe } from "../../stripe";
import { ApiError } from "../../errors";
import { BOOKING_HOLD_MINUTES } from "../../constants";
import { toObjectId } from "../../objectId";
import { assertValidRange, calculateTotal, getRentalDays, todayISO } from "../../rental";
import type { SessionUser } from "@/lib/session";
import type { CreateBookingInput } from "./bookings.validation";

const bookings = () => collections.bookings();

// Bookings holding inventory: confirmed, or pending with the hold still active
export const activeHold = () => ({
  $or: [{ bookingStatus: "confirmed" }, { bookingStatus: "pending", holdExpiresAt: { $gt: new Date() } }],
});

// Max units booked at once in this date range (excluding excludeId)
async function getPeakReserved(
  equipmentId: string,
  start: string,
  end: string,
  excludeId?: ObjectId
) {
  const filter: Record<string, unknown> = {
    $and: [{ equipmentId, startDate: { $lte: end }, endDate: { $gte: start } }, activeHold()],
  };
  if (excludeId) filter._id = { $ne: excludeId };

  const overlapping = await bookings()
    .find(filter, { projection: { startDate: 1, endDate: 1, quantity: 1 } })
    .toArray();

  // Peak load always falls on some booking's start date (or the range start)
  const points = [
    start,
    ...(overlapping.map((b) => b.startDate as string).filter((d) => d > start && d <= end)),
  ];
  let peak = 0;
  for (const p of points) {
    const load = overlapping
      .filter((b) => (b.startDate as string) <= p && (b.endDate as string) >= p)
      .reduce((sum, b) => sum + (b.quantity as number), 0);
    peak = Math.max(peak, load);
  }
  return peak;
}

export async function assertAvailable(
  equipmentId: string,
  stock: number,
  start: string,
  end: string,
  quantity: number,
  excludeId?: ObjectId
) {
  const peak = await getPeakReserved(equipmentId, start, end, excludeId);
  if (peak + quantity > stock) {
    const left = Math.max(stock - peak, 0);
    throw new ApiError(409, `Only ${left} units are available on these dates`);
  }
}

export async function createBooking(user: SessionUser, input: CreateBookingInput) {
  const equipment = await collections
    .equipment()
    .findOne({ _id: toObjectId(input.equipmentId), status: "approved" });
  if (!equipment) throw new ApiError(404, "Equipment not found");

  assertValidRange(input.startDate, input.endDate);
  if (input.quantity > (equipment.quantity as number)) {
    throw new ApiError(400, `You can book at most ${equipment.quantity} units`);
  }

  const equipmentId = equipment._id.toString();

  // The same customer cannot hold two overlapping reservations for this equipment
  const duplicate = await bookings().findOne({
    $and: [
      { equipmentId, customerId: user.id, startDate: { $lte: input.endDate }, endDate: { $gte: input.startDate } },
      activeHold(),
    ],
  });
  if (duplicate) throw new ApiError(409, "You already have an active booking for this equipment on these dates");

  await assertAvailable(equipmentId, equipment.quantity as number, input.startDate, input.endDate, input.quantity);

  const now = new Date();
  const doc = {
    equipmentId,
    equipmentName: equipment.name,
    equipmentImage: equipment.image,
    rentalType: equipment.rentalType,
    unitPrice: equipment.price,
    customerId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    ownerId: equipment.ownerId,
    ownerName: equipment.ownerName,
    startDate: input.startDate,
    endDate: input.endDate,
    rentalDuration: getRentalDays(input.startDate, input.endDate), // total rental days, server-calculated
    quantity: input.quantity,
    // Total is calculated on the server; the client's total is not trusted
    totalAmount: calculateTotal(
      equipment.price as number,
      equipment.rentalType as string,
      input.startDate,
      input.endDate,
      input.quantity
    ),
    contactNumber: input.contactNumber,
    deliveryAddress: input.deliveryAddress,
    notes: input.notes,
    paymentStatus: "unpaid",
    bookingStatus: "pending",
    holdExpiresAt: new Date(now.getTime() + BOOKING_HOLD_MINUTES * 60_000),
    createdAt: now,
    updatedAt: now,
  };

  const { insertedId } = await bookings().insertOne(doc);

  // Race condition check: re-check after insert. If over-booked, delete the record.
  try {
    await assertAvailable(
      equipmentId,
      equipment.quantity as number,
      input.startDate,
      input.endDate,
      input.quantity,
      insertedId
    );
  } catch (err) {
    await bookings().deleteOne({ _id: insertedId });
    throw err;
  }

  return { ...doc, _id: insertedId };
}

// Paid bookings whose end date has passed are automatically marked "completed"
export async function completeFinishedRentals() {
  await bookings().updateMany(
    { bookingStatus: "confirmed", paymentStatus: "paid", endDate: { $lt: todayISO() } },
    { $set: { bookingStatus: "completed", updatedAt: new Date() } }
  );
}

export async function listByCustomer(customerId: string) {
  await completeFinishedRentals();
  return bookings().find({ customerId }).sort({ createdAt: -1 }).toArray();
}

export async function listByOwner(ownerId: string) {
  await completeFinishedRentals();
  return bookings().find({ ownerId }).sort({ createdAt: -1 }).toArray();
}

export async function listAll() {
  await completeFinishedRentals();
  return bookings().find().sort({ createdAt: -1 }).toArray();
}

// Full Stripe refund for a paid booking (idempotent: a booking already
// refunded — by us or from the Stripe dashboard — is left untouched).
async function refundBookingPayment(booking: Record<string, unknown> & { _id: ObjectId }) {
  const bookingId = booking._id.toString();
  const payment = await collections.payments().findOne({ bookingId });
  if (!payment || payment.paymentStatus === "refunded") return;

  const intentId = (payment.paymentIntentId ?? payment.stripePaymentIntentId) as string | undefined;
  if (!intentId) {
    throw new ApiError(409, "No Stripe payment found for this booking — refund it manually in Stripe");
  }

  let refund;
  try {
    refund = await getStripe().refunds.create({ payment_intent: intentId, reason: "requested_by_customer" });
  } catch (err) {
    // Nothing was refunded, so the booking stays untouched and the admin can retry
    throw new ApiError(409, `Stripe refund failed: ${err instanceof Error ? err.message : "unknown error"}`);
  }
  if (refund.status === "failed") throw new ApiError(409, "Stripe refund failed");

  const now = new Date();
  await collections.payments().updateOne(
    { bookingId, paymentStatus: { $ne: "refunded" } },
    { $set: { status: "refunded", paymentStatus: "refunded", refundId: refund.id, refundedAt: now, updatedAt: now } }
  );
}

export async function updateStatus(user: SessionUser, id: string, status: string) {
  const _id = toObjectId(id);
  const booking = await bookings().findOne({ _id });
  if (!booking) throw new ApiError(404, "Booking not found");

  if (user.role === "admin") {
    if (status === "confirmed") {
      if (booking.paymentStatus !== "paid") throw new ApiError(400, "Cannot confirm without payment");
      if (booking.bookingStatus !== "pending") throw new ApiError(400, "Only pending bookings can be confirmed");
    }
    if (status === "completed" && booking.bookingStatus !== "confirmed") {
      throw new ApiError(400, "Only confirmed bookings can be completed");
    }
    if (status === "cancelled" && booking.paymentStatus === "paid") {
      // Refund first: if it fails nothing changes; if it succeeds the retry below is a no-op
      await refundBookingPayment(booking);
    }
  } else if (user.role === "owner") {
    if (booking.ownerId !== user.id) throw new ApiError(403, "This is not a booking for your equipment");
    if (status !== "completed" || booking.bookingStatus !== "confirmed") {
      throw new ApiError(400, "Owners can only complete confirmed bookings");
    }
  } else {
    if (booking.customerId !== user.id) throw new ApiError(403, "This is not your booking");
    if (status !== "cancelled" || booking.bookingStatus !== "pending" || booking.paymentStatus === "paid") {
      throw new ApiError(400, "Only unpaid pending bookings can be cancelled");
    }
    // Expire any open Stripe session so payment cannot happen later (best effort)
    if (booking.stripeSessionId) {
      try {
        await getStripe().checkout.sessions.expire(booking.stripeSessionId as string);
      } catch {
        // Stripe not configured or session already gone — nothing left to expire
      }
    }
  }

  const update = {
    $set: {
      bookingStatus: status,
      updatedAt: new Date(),
      ...(status === "cancelled" &&
        booking.paymentStatus === "paid" && { paymentStatus: "refunded", refundedAt: new Date() }),
    },
    ...(status === "cancelled" && { $unset: { holdExpiresAt: "" } }),
  };
  return bookings().findOneAndUpdate({ _id }, update, { returnDocument: "after" });
}
