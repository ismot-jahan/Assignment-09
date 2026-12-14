import { collections } from "@/lib/db";
import { ApiError } from "../../errors";
import { toObjectId } from "../../objectId";

export async function listFavorites(customerId: string) {
  const favorites = await collections.favorites().find({ customerId }).sort({ createdAt: -1 }).toArray();
  const ids = favorites.map((f) => toObjectId(f.equipmentId as string));
  const items = await collections.equipment().find({ _id: { $in: ids }, status: "approved" }).toArray();
  const byId = new Map(items.map((e) => [e._id.toString(), e]));

  // If the equipment was deleted or rejected, equipment is undefined; the client filters it out
  return favorites.map((f) => ({ ...f, equipment: byId.get(f.equipmentId as string) }));
}

export async function addFavorite(customerId: string, equipmentId: string) {
  const exists = await collections.equipment().findOne({ _id: toObjectId(equipmentId), status: "approved" });
  if (!exists) throw new ApiError(404, "Equipment not found");

  await collections
    .favorites()
    .updateOne({ customerId, equipmentId }, { $setOnInsert: { createdAt: new Date() } }, { upsert: true });
  return collections.favorites().findOne({ customerId, equipmentId });
}

export async function removeFavorite(customerId: string, equipmentId: string) {
  toObjectId(equipmentId, "equipment id");
  await collections.favorites().deleteOne({ customerId, equipmentId });
}
