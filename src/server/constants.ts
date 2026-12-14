// Server-side constants, ported from the old Express server's utils/constants.js.
// Values are identical; enums shared with the UI stay in src/constants/index.ts.
export const ROLES = ["customer", "owner", "admin"] as const;

export const EQUIPMENT_STATUSES = ["pending", "approved", "rejected"] as const;
export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "expired", "refunded"] as const;

// The Stripe session expires after 31 minutes, longer than the booking hold,
// so no one can take that inventory before the session expires.
export const CHECKOUT_SESSION_MINUTES = 31;
export const BOOKING_HOLD_MINUTES = 35;
export const MAX_RENTAL_DAYS = 365;

export const OBJECT_ID_RE = /^[a-f\d]{24}$/i;
export const PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/;
