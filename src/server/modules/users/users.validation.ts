import { z } from "zod";
import { PHONE_RE, ROLES } from "../../constants";

// strictObject: extra fields (e.g. "role") cause a 400 error
export const updateMeSchema = z.strictObject({
  name: z.string().trim().min(2).max(80).optional(),
  image: z.union([z.string().url(), z.literal("")]).optional(),
  phone: z.union([z.string().regex(PHONE_RE, "Invalid phone number"), z.literal("")]).optional(),
  address: z.string().trim().max(300).optional(),
});

export type UpdateMeInput = z.infer<typeof updateMeSchema>;

export const updateRoleSchema = z.strictObject({ role: z.enum(ROLES) });
