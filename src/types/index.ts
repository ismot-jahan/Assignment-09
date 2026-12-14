import type {
  EquipmentCategory,
  EquipmentStatus,
  RentalType,
  UserRole,
} from "@/constants";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  address?: string;
  createdAt?: string;
}

export interface Equipment {
  _id: string;
  name: string;
  description: string;
  category: EquipmentCategory;
  location: string;
  price: number;
  rentalType: RentalType;
  quantity: number;
  condition: "New" | "Like New" | "Good" | "Fair";
  brand: string;
  model: string;
  image: string;
  terms: string;
  status: EquipmentStatus;
  ownerId: string;
  ownerName?: string;
  ownerEmail?: string;
  createdAt: string;
}

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "expired";

export interface Booking {
  _id: string;
  equipmentId: string;
  equipmentName: string;
  equipmentImage?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  ownerId: string;
  ownerName?: string;
  startDate: string;
  endDate: string;
  quantity: number;
  totalAmount: number;
  contactNumber: string;
  deliveryAddress: string;
  notes?: string;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  createdAt: string;
}

export interface Favorite {
  _id: string;
  equipmentId: string;
  customerId: string;
  equipment?: Equipment;
  createdAt: string;
}

export interface Payment {
  _id: string;
  bookingId: string;
  amount: number;
  currency: string;
  status: string;
  stripeSessionId: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}