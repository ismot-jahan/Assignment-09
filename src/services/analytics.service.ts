import { api } from "@/lib/api";

export interface MonthlyStat {
  month: string;
  bookings?: number;
  earnings?: number;
}

export interface OwnerAnalytics {
  totalListed: number;
  completedRentals: number;
  totalEarnings: number;
  monthlyEarnings: MonthlyStat[];
}

export interface AdminAnalytics {
  totalUsers: number;
  totalEquipment: number;
  totalBookings: number;
  pendingApprovals: number;
  completedRentals: number;
  totalRevenue: number;
  monthlyBookings: MonthlyStat[];
}

export const analyticsService = {
  owner: () => api.get<OwnerAnalytics>("/api/analytics/owner"),
  admin: () => api.get<AdminAnalytics>("/api/analytics/admin"),
};