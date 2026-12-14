// Single source of truth for the enums shared by forms, types and UI lists.
// Keep these in sync with the backend's validation.

export const EQUIPMENT_CATEGORIES = [
  "Construction",
  "Power Tools",
  "Camera & Photography",
  "Audio & Lighting",
  "Agriculture",
  "Medical",
  "Party & Events",
  "Other",
] as const;

export const EQUIPMENT_CONDITIONS = ["New", "Like New", "Good", "Fair"] as const;

export const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"] as const;

export const USER_ROLES = ["customer", "owner", "admin"] as const;

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];
export type RentalType = (typeof RENTAL_TYPES)[number];
export type UserRole = (typeof USER_ROLES)[number];
export type EquipmentStatus = "pending" | "approved" | "rejected";
