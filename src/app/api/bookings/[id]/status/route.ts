import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/bookings/bookings.service";
import { updateBookingStatusSchema } from "@/server/modules/bookings/bookings.validation";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/bookings/:id/status — any authenticated user; the service
// enforces the per-role rules and ownership (admin/owner/customer).
export async function PATCH(req: Request, { params }: Params) {
  return apiHandler(async () => {
    const user = await requireUser();
    const { status } = updateBookingStatusSchema.parse(await jsonBody(req));
    const booking = await service.updateStatus(user, (await params).id, status);
    return sendSuccess(booking, "Booking status updated");
  });
}

