import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().min(2, "Must be at least 2 characters"),
  image: z.string().url("Valid image URL").optional().or(z.literal("")),
  phone: z
    .string()
    .regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Enter a valid Bangladeshi phone number")
    .optional()
    .or(z.literal("")),
  address: z.string().optional(),
});

export type ProfileValues = z.infer<typeof profileSchema>;