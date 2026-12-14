import { ObjectId } from "mongodb";
import { ApiError } from "./errors";
import { OBJECT_ID_RE } from "./constants";

export function toObjectId(id: string, label = "id") {
  if (!OBJECT_ID_RE.test(id)) throw new ApiError(400, `Invalid ${label}`);
  return new ObjectId(id);
}
