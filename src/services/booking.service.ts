import { api } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

export interface CreateBookingInput {
  equipmentId: string;
  startDate: string;
  endDate: string;
  quantity: number;
  contactNumber: string;
  deliveryAddress: string;
  notes?: string;
}

export const bookingService = {
  create: (data: CreateBookingInput) => api.post<Booking>("/api/bookings", data),
  getMyRentals: () => api.get<Booking[]>("/api/bookings/my-rentals"),
  getOwnerBookings: () => api.get<Booking[]>("/api/bookings/owner"),
  getAdminBookings: () => api.get<Booking[]>("/api/bookings/admin"),
  updateStatus: (id: string, status: BookingStatus) =>
    api.patch<Booking>(`/api/bookings/${id}/status`, { status }),
};