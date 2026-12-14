import { z } from "zod";

export const bookingSchema = z
  .object({
    startDate: z.string().min(1, "Enter a start date"),
    endDate: z.string().min(1, "Enter an end date"),
    quantity: z.number({ message: "Enter a quantity" }).int().min(1, "Must be at least 1"),
    contactNumber: z
      .string()
      .regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Enter a valid Bangladeshi phone number"),
    deliveryAddress: z.string().min(5, "Enter your full address"),
    notes: z.string().optional(),
  })
  .refine((d) => d.startDate >= new Date().toISOString().slice(0, 10), {
    message: "Start date cannot be before today",
    path: ["startDate"],
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: "End date must be after the start date",
    path: ["endDate"],
  });

export type BookingValues = z.infer<typeof bookingSchema>;