import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/favorites/favorites.service";

type Params = { params: Promise<{ id: string }> };

// DELETE /api/favorites/:id — :id is the equipmentId, customer only
export async function DELETE(_req: Request, { params }: Params) {
  return apiHandler(async () => {
    const user = await requireUser("customer");
    await service.removeFavorite(user.id, (await params).id);
    return sendSuccess(null, "Removed from favorites");
  });
}

