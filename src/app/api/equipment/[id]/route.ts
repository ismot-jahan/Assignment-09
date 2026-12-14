import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/equipment/equipment.service";
import { updateEquipmentSchema } from "@/server/modules/equipment/equipment.validation";

type Params = { params: Promise<{ id: string }> };

// GET /api/equipment/:id — customer only (same restriction as the old Express route)
export async function GET(_req: Request, { params }: Params) {
  return apiHandler(async () => {
    await requireUser("customer");
    return sendSuccess(await service.getApprovedById((await params).id), "Equipment fetched");
  });
}

// PATCH /api/equipment/:id — owner or admin (ownership enforced in the service)
export async function PATCH(req: Request, { params }: Params) {
  return apiHandler(async () => {
    const user = await requireUser("owner", "admin");
    const input = updateEquipmentSchema.parse(await jsonBody(req));
    return sendSuccess(await service.update(user, (await params).id, input), "Equipment updated");
  });
}

// DELETE /api/equipment/:id — owner or admin (ownership enforced in the service)
export async function DELETE(_req: Request, { params }: Params) {
  return apiHandler(async () => {
    const user = await requireUser("owner", "admin");
    await service.remove(user, (await params).id);
    return sendSuccess(null, "Equipment deleted");
  });
}

