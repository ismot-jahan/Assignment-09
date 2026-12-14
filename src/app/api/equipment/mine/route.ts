import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/equipment/equipment.service";

// GET /api/equipment/mine — owner only
export async function GET() {
  return apiHandler(async () => {
    const user = await requireUser("owner");
    return sendSuccess(await service.listByOwner(user.id), "Your equipment fetched");
  });
}


