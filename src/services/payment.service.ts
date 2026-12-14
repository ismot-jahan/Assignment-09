import { api } from "@/lib/api";
import type { Payment } from "@/types";

export const paymentService = {
  createCheckoutSession: (bookingId: string) =>
    api.post<{ url: string }>("/api/payments/create-checkout-session", { bookingId }),
  getMyPayments: () => api.get<Payment[]>("/api/payments/my-payments"),
};