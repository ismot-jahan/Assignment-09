import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/analytics/analytics.service";

// GET /api/analytics/admin — admin only
export async function GET() {
  return apiHandler(async () => {
    await requireUser("admin");
    return sendSuccess(await service.adminAnalytics(), "Admin analytics fetched");
  });
}


