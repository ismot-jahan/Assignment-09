import { z } from "zod";
import { EQUIPMENT_CATEGORIES, EQUIPMENT_CONDITIONS, RENTAL_TYPES } from "@/constants";

export const equipmentSchema = z.object({
  name: z.string().min(3, "Must be at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  category: z.enum(EQUIPMENT_CATEGORIES, { message: "Select a category" }),
  location: z.string().min(2, "Enter a location"),
  price: z.number({ message: "Enter a price" }).positive("Price must be greater than 0"),
  rentalType: z.enum(RENTAL_TYPES, { message: "Select a rental type" }),
  quantity: z.number({ message: "Enter a quantity" }).int().min(1, "Must be at least 1"),
  condition: z.enum(EQUIPMENT_CONDITIONS, { message: "Select a condition" }),
  brand: z.string().min(1, "Enter a brand"),
  model: z.string().min(1, "Enter a model"),
  image: z.string().url("Upload an image"),
  terms: z.string().min(10, "Write the rental terms"),
});

export type EquipmentValues = z.infer<typeof equipmentSchema>;