import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/equipment/equipment.service";
import {
  createEquipmentSchema,
  listQuerySchema,
} from "@/server/modules/equipment/equipment.validation";

// GET /api/equipment — public list (approved only), formerly Express GET /
export async function GET(req: Request) {
  return apiHandler(async () => {
    const query = Object.fromEntries(new URL(req.url).searchParams);
    const { items, meta } = await service.listApproved(listQuerySchema.parse(query));
    return sendSuccess(items, "Equipment fetched", 200, meta);
  });
}

// POST /api/equipment — owner only
export async function POST(req: Request) {
  return apiHandler(async () => {
    const user = await requireUser("owner");
    const input = createEquipmentSchema.parse(await jsonBody(req));
    return sendSuccess(await service.create(user, input), "Equipment submitted for approval", 201);
  });
}


