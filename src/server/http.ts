import { ApiError } from "./errors";

// Equivalent of express.json() failing with "Invalid JSON body" (400).
export async function jsonBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body");
  }
}
