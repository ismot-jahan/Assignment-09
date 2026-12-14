import { api } from "@/lib/api";
import type { Favorite } from "@/types";

export const favoriteService = {
  getAll: () => api.get<Favorite[]>("/api/favorites"),
  add: (equipmentId: string) => api.post<Favorite>("/api/favorites", { equipmentId }),
  // :id is the equipmentId
  remove: (equipmentId: string) => api.delete<null>(`/api/favorites/${equipmentId}`),
};