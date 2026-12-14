import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/users/users.service";

// GET /api/users — admin only
export async function GET() {
  return apiHandler(async () => {
    await requireUser("admin");
    return sendSuccess(await service.listUsers(), "Users fetched");
  });
}


