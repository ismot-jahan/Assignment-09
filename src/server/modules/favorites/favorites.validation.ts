import { z } from "zod";
import { OBJECT_ID_RE } from "../../constants";

export const addFavoriteSchema = z.strictObject({
  equipmentId: z.string().regex(OBJECT_ID_RE, "Invalid equipment id"),
});
