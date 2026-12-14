import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/users/users.service";
import { updateMeSchema } from "@/server/modules/users/users.validation";

// GET /api/users/me — any authenticated user
export async function GET() {
  return apiHandler(async () => {
    const user = await requireUser();
    return sendSuccess(await service.getMe(user.id), "Profile fetched");
  });
}

// PATCH /api/users/me — any authenticated user (role can never be set here)
export async function PATCH(req: Request) {
  return apiHandler(async () => {
    const user = await requireUser();
    const input = updateMeSchema.parse(await jsonBody(req));
    return sendSuccess(await service.updateMe(user.id, input), "Profile updated");
  });
}


