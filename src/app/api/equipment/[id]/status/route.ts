import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/equipment/equipment.service";
import { updateStatusSchema } from "@/server/modules/equipment/equipment.validation";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/equipment/:id/status — admin only
export async function PATCH(req: Request, { params }: Params) {
  return apiHandler(async () => {
    await requireUser("admin");
    const { status } = updateStatusSchema.parse(await jsonBody(req));
    return sendSuccess(await service.setStatus((await params).id, status), "Status updated");
  });
}

