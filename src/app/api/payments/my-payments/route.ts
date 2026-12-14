import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import * as service from "@/server/modules/payments/payments.service";

// GET /api/payments/my-payments — any authenticated user (same as Express route)
export async function GET() {
  return apiHandler(async () => {
    const user = await requireUser();
    return sendSuccess(await service.listMyPayments(user.id), "Payments fetched");
  });
}


