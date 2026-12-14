import type { UserRole } from "@/constants";

export function getDashboardPath(role: UserRole) {
  return `/dashboard/${role}`;
}