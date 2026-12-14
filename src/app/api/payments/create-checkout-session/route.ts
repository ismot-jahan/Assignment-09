import { requireUser } from "@/lib/session";
import { apiHandler, sendSuccess } from "@/server/errors";
import { jsonBody } from "@/server/http";
import * as service from "@/server/modules/payments/payments.service";
import { checkoutSchema } from "@/server/modules/payments/payments.validation";

// POST /api/payments/create-checkout-session — customer only
export async function POST(req: Request) {
  return apiHandler(async () => {
    const user = await requireUser("customer");
    const { bookingId } = checkoutSchema.parse(await jsonBody(req));
    return sendSuccess(await service.createCheckoutSession(user, bookingId), "Checkout session created", 201);
  });
}


