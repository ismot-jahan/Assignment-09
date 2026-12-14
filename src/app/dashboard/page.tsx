"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getDashboardPath } from "@/utils/roles";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardIndex() {
  const { user, isPending } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    router.replace(user ? getDashboardPath(user.role) : "/auth/login");
  }, [isPending, user, router]);

  return <Skeleton className="m-8 h-40" />;
}