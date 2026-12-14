import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/favorites/favorites.service";
import { addFavoriteSchema } from "@/server/modules/favorites/favorites.validation";

// GET /api/favorites — customer only
export async function GET() {
  return apiHandler(async () => {
    const user = await requireUser("customer");
    return sendSuccess(await service.listFavorites(user.id), "Favorites fetched");
  });
}

// POST /api/favorites — customer only
export async function POST(req: Request) {
  return apiHandler(async () => {
    const user = await requireUser("customer");
    const { equipmentId } = addFavoriteSchema.parse(await jsonBody(req));
    return sendSuccess(await service.addFavorite(user.id, equipmentId), "Added to favorites", 201);
  });
}


