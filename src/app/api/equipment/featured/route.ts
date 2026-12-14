import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/equipment/equipment.service";

// GET /api/equipment/featured — public
export async function GET() {
  return apiHandler(async () => sendSuccess(await service.listFeatured(), "Featured equipment fetched"));
}


