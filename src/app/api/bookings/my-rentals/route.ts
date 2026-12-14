import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/bookings/bookings.service";

// GET /api/bookings/my-rentals — customer only
export async function GET() {
  return apiHandler(async () => {
    const user = await requireUser("customer");
    return sendSuccess(await service.listByCustomer(user.id), "Rentals fetched");
  });
}


