import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import { uploadImage } from "@/server/modules/upload/upload.service";

// POST /api/upload — any authenticated user
export async function POST(req: Request) {
  return apiHandler(async () => {
    await requireUser();
    return sendSuccess(await uploadImage(await jsonBody(req)), "Image uploaded", 201);
  });
}


