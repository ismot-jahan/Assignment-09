import { z } from "zod";
import { EQUIPMENT_STATUSES } from "../../constants";
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_CONDITIONS,
  RENTAL_TYPES,
} from "@/constants";

const fields = {
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().min(20).max(3000),
  category: z.enum(EQUIPMENT_CATEGORIES),
  location: z.string().trim().min(2).max(120),
  price: z.number().positive().max(10_000_000),
  rentalType: z.enum(RENTAL_TYPES),
  quantity: z.number().int().min(0).max(10_000),
  condition: z.enum(EQUIPMENT_CONDITIONS),
  brand: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(80),
  image: z.string().url().refine((u) => /^https?:\/\//.test(u) || u.startsWith("/uploads/"), "Image URL must be http(s)"),
  terms: z.string().trim().min(10).max(3000),
};

// status, ownerId etc. are not taken from the body (strict)
export const createEquipmentSchema = z.strictObject(fields);
export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;

export const updateEquipmentSchema = z.strictObject(fields).partial();
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;

export const updateStatusSchema = z.strictObject({ status: z.enum(EQUIPMENT_STATUSES) });

export const listQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.enum(EQUIPMENT_CATEGORIES).optional(),
  rentalType: z.enum(RENTAL_TYPES).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  availability: z.enum(["available", "unavailable"]).optional(),
  sort: z.enum(["price_asc", "price_desc", "newest"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
});

export type ListEquipmentQuery = z.infer<typeof listQuerySchema>;
