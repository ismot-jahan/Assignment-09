import type { Document } from "mongodb";
import { collections } from "@/lib/db";
import { ApiError } from "../../errors";
import { OBJECT_ID_RE } from "../../constants";
import { toObjectId } from "../../objectId";
import type { SessionUser } from "@/lib/session";
import type { UpdateMeInput } from "./users.validation";

export function toPublicUser(u: Document) {
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    image: u.image ?? null,
    role: u.role ?? "customer",
    phone: u.phone ?? "",
    address: u.address ?? "",
    createdAt: u.createdAt,
  };
}

export async function findUserById(id: string) {
  if (!OBJECT_ID_RE.test(id)) return null;
  return collections.users().findOne({ _id: toObjectId(id) });
}

export async function getMe(userId: string) {
  const user = await findUserById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return toPublicUser(user);
}

export async function updateMe(userId: string, input: UpdateMeInput) {
  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (input.name !== undefined) set.name = input.name;
  if (input.image !== undefined) set.image = input.image === "" ? null : input.image;
  if (input.phone !== undefined) set.phone = input.phone;
  if (input.address !== undefined) set.address = input.address;

  const updated = await collections
    .users()
    .findOneAndUpdate({ _id: toObjectId(userId) }, { $set: set }, { returnDocument: "after" });
  if (!updated) throw new ApiError(404, "User not found");
  return toPublicUser(updated);
}

export async function listUsers() {
  const users = await collections.users().find().sort({ createdAt: -1 }).toArray();
  return users.map(toPublicUser);
}

export async function changeRole(actor: SessionUser, targetId: string, role: string) {
  if (actor.id === targetId) throw new ApiError(400, "You cannot change your own role");
  const updated = await collections
    .users()
    .findOneAndUpdate(
      { _id: toObjectId(targetId) },
      { $set: { role, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
  if (!updated) throw new ApiError(404, "User not found");
  return toPublicUser(updated);
}
