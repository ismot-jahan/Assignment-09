"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { AppUser } from "@/types";

export function useAuth() {
  const router = useRouter();
  const { data, isPending, refetch } = authClient.useSession();
  const user = (data?.user as AppUser | undefined) ?? null;

  async function logout() {
    await authClient.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return { user, role: user?.role, isPending, isAuthenticated: !!user, logout, refetch };
}