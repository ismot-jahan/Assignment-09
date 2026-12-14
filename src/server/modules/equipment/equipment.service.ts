import { collections } from "@/lib/db";
import { ApiError } from "../../errors";
import { toObjectId } from "../../objectId";
import { todayISO } from "../../rental";
import { activeHold } from "../bookings/bookings.service";
import type { SessionUser } from "@/lib/session";
import type {
  CreateEquipmentInput,
  ListEquipmentQuery,
  UpdateEquipmentInput,
} from "./equipment.validation";

const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: -1 },
  price_desc: { price: -1, _id: -1 },
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function assertCanManage(user: SessionUser, equipment: Record<string, unknown>) {
  if (user.role !== "admin" && equipment.ownerId !== user.id) {
    throw new ApiError(403, "You can only manage your own equipment");
  }
}

// Public list: approved only
export async function listApproved(q: ListEquipmentQuery) {
  const filter: Record<string, unknown> = { status: "approved" };

  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search), "i");
    filter.$or = [{ name: rx }, { location: rx }, { category: rx }];
  }
  if (q.category) filter.category = q.category;
  if (q.rentalType) filter.rentalType = q.rentalType;
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.price = {
      ...(q.minPrice !== undefined && { $gte: q.minPrice }),
      ...(q.maxPrice !== undefined && { $lte: q.maxPrice }),
    };
  }
  if (q.availability === "available") filter.quantity = { $gt: 0 };
  if (q.availability === "unavailable") filter.quantity = { $lte: 0 };

  const col = collections.equipment();
  const [items, total] = await Promise.all([
    col
      .find(filter)
      .sort(SORTS[q.sort])
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .toArray(),
    col.countDocuments(filter),
  ]);

  return {
    items,
    meta: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
  };
}

// Featured = the 6 approved equipment with the most paid bookings (aggregation)
export async function listFeatured() {
  return collections
    .equipment()
    .aggregate([
      { $match: { status: "approved", quantity: { $gt: 0 } } },
      {
        $lookup: {
          from: "bookings",
          let: { eid: { $toString: "$_id" } },
          pipeline: [
            {
              $match: {
                $expr: { $and: [{ $eq: ["$equipmentId", "$$eid"] }, { $eq: ["$paymentStatus", "paid"] }] },
              },
            },
            { $count: "n" },
          ],
          as: "stats",
        },
      },
      { $addFields: { popularity: { $ifNull: [{ $arrayElemAt: ["$stats.n", 0] }, 0] } } },
      { $sort: { popularity: -1, createdAt: -1 } },
      { $limit: 6 },
      { $project: { stats: 0, popularity: 0 } },
    ])
    .toArray();
}

export const listByOwner = (ownerId: string) =>
  collections.equipment().find({ ownerId }).sort({ createdAt: -1 }).toArray();

export const listAll = () => collections.equipment().find().sort({ createdAt: -1 }).toArray();

export async function getApprovedById(id: string) {
  const equipment = await collections.equipment().findOne({ _id: toObjectId(id), status: "approved" });
  if (!equipment) throw new ApiError(404, "Equipment not found");
  return equipment;
}

export async function create(user: SessionUser, input: CreateEquipmentInput) {
  const now = new Date();
  const doc = {
    ...input,
    status: "pending", // always pending, never taken from the client
    ownerId: user.id,
    ownerName: user.name,
    ownerEmail: user.email,
    createdAt: now,
    updatedAt: now,
  };
  const { insertedId } = await collections.equipment().insertOne(doc);
  return { ...doc, _id: insertedId };
}

export async function update(user: SessionUser, id: string, input: UpdateEquipmentInput) {
  const _id = toObjectId(id);
  const existing = await collections.equipment().findOne({ _id });
  if (!existing) throw new ApiError(404, "Equipment not found");
  assertCanManage(user, existing);

  return collections
    .equipment()
    .findOneAndUpdate({ _id }, { $set: { ...input, updatedAt: new Date() } }, { returnDocument: "after" });
}

export async function remove(user: SessionUser, id: string) {
  const _id = toObjectId(id);
  const existing = await collections.equipment().findOne({ _id });
  if (!existing) throw new ApiError(404, "Equipment not found");
  assertCanManage(user, existing);

  // Cannot delete while there are current or future bookings
  const activeCount = await collections.bookings().countDocuments({
    $and: [{ equipmentId: id, endDate: { $gte: todayISO() } }, activeHold()],
  });
  if (activeCount > 0) throw new ApiError(409, "This equipment has active bookings and cannot be deleted");

  await collections.equipment().deleteOne({ _id });
  await collections.favorites().deleteMany({ equipmentId: id });
}

export async function setStatus(id: string, status: string) {
  const updated = await collections
    .equipment()
    .findOneAndUpdate(
      { _id: toObjectId(id) },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
  if (!updated) throw new ApiError(404, "Equipment not found");
  return updated;
}
