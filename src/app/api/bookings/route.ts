import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/bookings/bookings.service";
import { createBookingSchema } from "@/server/modules/bookings/bookings.validation";

// POST /api/bookings — customer only
export async function POST(req: Request) {
  return apiHandler(async () => {
    const user = await requireUser("customer");
    const input = createBookingSchema.parse(await jsonBody(req));
    return sendSuccess(await service.createBooking(user, input), "Booking created", 201);
  });
}


