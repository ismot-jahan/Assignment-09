import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/analytics/analytics.service";

// GET /api/analytics/owner — owner only
export async function GET() {
  return apiHandler(async () => {
    const user = await requireUser("owner");
    return sendSuccess(await service.ownerAnalytics(user.id), "Owner analytics fetched");
  });
}


