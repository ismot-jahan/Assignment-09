import { api } from "@/lib/api";
import type { Equipment } from "@/types";

export interface EquipmentQuery {
  search?: string;
  category?: string;
  rentalType?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: "available" | "unavailable";
  sort?: "price_asc" | "price_desc" | "newest";
  page?: number;
  limit?: number;
}

export type EquipmentInput = Omit<
  Equipment,
  "_id" | "status" | "ownerId" | "ownerName" | "ownerEmail" | "createdAt"
>;

export const equipmentService = {
  getAll: (query?: EquipmentQuery) =>
    api.get<Equipment[]>("/api/equipment", { query: { ...query }, auth: false }),
  getFeatured: () => api.get<Equipment[]>("/api/equipment/featured", { auth: false }),
  getById: (id: string) => api.get<Equipment>(`/api/equipment/${id}`),
  getMine: () => api.get<Equipment[]>("/api/equipment/mine"),
  getAllForAdmin: () => api.get<Equipment[]>("/api/equipment/admin/all"),
  create: (data: EquipmentInput) => api.post<Equipment>("/api/equipment", data),
  update: (id: string, data: Partial<EquipmentInput>) =>
    api.patch<Equipment>(`/api/equipment/${id}`, data),
  remove: (id: string) => api.delete<null>(`/api/equipment/${id}`),
  updateStatus: (id: string, status: "approved" | "rejected" | "pending") =>
    api.patch<Equipment>(`/api/equipment/${id}/status`, { status }),
};