import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/bookings/bookings.service";

// GET /api/bookings/admin — admin only
export async function GET() {
  return apiHandler(async () => {
    await requireUser("admin");
    return sendSuccess(await service.listAll(), "All bookings fetched");
  });
}


