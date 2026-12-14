import type { RentalType } from "@/constants";

const DAY_MS = 86_400_000;

export const RENTAL_UNIT: Record<RentalType, string> = {
  Daily: "day",
  Weekly: "week",
  Monthly: "month",
};

// Both the start and end dates are counted (1 Jan - 3 Jan = 3 days)
export function getRentalDays(start: string, end: string) {
  if (!start || !end) return 0;
  const diff = (new Date(end).getTime() - new Date(start).getTime()) / DAY_MS;
  return Number.isFinite(diff) && diff >= 0 ? Math.round(diff) + 1 : 0;
}

export function getRentalUnits(days: number, type: RentalType) {
  if (days <= 0) return 0;
  if (type === "Weekly") return Math.ceil(days / 7);
  if (type === "Monthly") return Math.ceil(days / 30);
  return days;
}

export function calculateTotal(
  price: number,
  type: RentalType,
  start: string,
  end: string,
  quantity: number
) {
  const units = getRentalUnits(getRentalDays(start, end), type);
  return units * price * (quantity > 0 ? quantity : 0);
}