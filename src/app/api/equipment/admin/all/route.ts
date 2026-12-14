import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/equipment/equipment.service";

// GET /api/equipment/admin/all — admin only
export async function GET() {
  return apiHandler(async () => {
    await requireUser("admin");
    return sendSuccess(await service.listAll(), "All equipment fetched");
  });
}


