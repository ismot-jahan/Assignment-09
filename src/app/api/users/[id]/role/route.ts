import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/users/users.service";
import { updateRoleSchema } from "@/server/modules/users/users.validation";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/users/:id/role — admin only
export async function PATCH(req: Request, { params }: Params) {
  return apiHandler(async () => {
    const actor = await requireUser("admin");
    const { role } = updateRoleSchema.parse(await jsonBody(req));
    const user = await service.changeRole(actor, (await params).id, role);
    return sendSuccess(user, "Role updated");
  });
}

