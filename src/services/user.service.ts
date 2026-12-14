import { api } from "@/lib/api";
import type { AppUser } from "@/types";
import type { UserRole } from "@/constants";

export const userService = {
  getMe: () => api.get<AppUser>("/api/users/me"),
  updateMe: (data: { name?: string; image?: string; phone?: string; address?: string }) =>
    api.patch<AppUser>("/api/users/me", data),
  getAll: () => api.get<AppUser[]>("/api/users"),
  updateRole: (id: string, role: UserRole) =>
    api.patch<AppUser>(`/api/users/${id}/role`, { role }),
};