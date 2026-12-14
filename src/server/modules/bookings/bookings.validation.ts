import { z } from "zod";
import { BOOKING_STATUSES, OBJECT_ID_RE, PHONE_RE } from "../../constants";
import { isValidISODate } from "../../rental";

const dateStr = z.string().refine(isValidISODate, "Date must be YYYY-MM-DD");

export const createBookingSchema = z.strictObject({
  equipmentId: z.string().regex(OBJECT_ID_RE, "Invalid equipment id"),
  startDate: dateStr,
  endDate: dateStr,
  quantity: z.number().int().min(1).max(1000),
  contactNumber: z.string().regex(PHONE_RE, "Invalid phone number"),
  deliveryAddress: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const updateBookingStatusSchema = z.strictObject({ status: z.enum(BOOKING_STATUSES) });
