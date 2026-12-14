import { ApiError } from "./errors";
import { MAX_RENTAL_DAYS } from "./constants";

const DAY_MS = 86_400_000;

export const todayISO = () => new Date().toISOString().slice(0, 10);

export function isValidISODate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Both the start and end days are counted
export function getRentalDays(start: string, end: string) {
  const diff = (Date.parse(end) - Date.parse(start)) / DAY_MS;
  return Number.isFinite(diff) && diff >= 0 ? Math.round(diff) + 1 : 0;
}

export function getRentalUnits(days: number, type: string) {
  if (days <= 0) return 0;
  if (type === "Weekly") return Math.ceil(days / 7);
  if (type === "Monthly") return Math.ceil(days / 30);
  return days;
}

export function calculateTotal(price: number, type: string, start: string, end: string, quantity: number) {
  return getRentalUnits(getRentalDays(start, end), type) * price * quantity;
}

export function assertValidRange(start: string, end: string) {
  if (end < start) throw new ApiError(400, "End date cannot be before start date");
  if (start < todayISO()) throw new ApiError(400, "Start date cannot be in the past");
  if (getRentalDays(start, end) > MAX_RENTAL_DAYS) {
    throw new ApiError(400, `Maximum rental period is ${MAX_RENTAL_DAYS} days`);
  }
}
