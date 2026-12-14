import { z } from "zod";
import { OBJECT_ID_RE } from "../../constants";

export const checkoutSchema = z.strictObject({
  bookingId: z.string().regex(OBJECT_ID_RE, "Invalid booking id"),
});
