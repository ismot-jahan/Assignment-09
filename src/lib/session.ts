import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "./auth";
import { collections } from "./db";
import { ApiError } from "@/server/errors";
import { OBJECT_ID_RE } from "@/server/constants";
import type { UserRole } from "@/constants";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Replaces the old Express verifyToken middleware: instead of verifying a
// Bearer JWT against JWKS, we read the Better Auth session cookie directly
// (same-origin), then load the user from MongoDB so role changes made by an
// admin take effect immediately — exactly like the old middleware did.
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  const userId = session.user.id;
  if (!OBJECT_ID_RE.test(userId)) return null;

  const user = await collections.users().findOne({ _id: new ObjectId(userId) });
  if (!user) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: (user.role as UserRole | undefined) ?? "customer",
  };
}

// Route-handler equivalent of verifyToken + verifyRole(...roles).
export async function requireUser(...roles: UserRole[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Authentication required");
  if (roles.length > 0 && !roles.includes(user.role)) {
    throw new ApiError(403, "Forbidden: access denied");
  }
  return user;
}
