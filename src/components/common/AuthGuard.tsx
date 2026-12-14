"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardPath } from "@/utils/roles";
import type { UserRole } from "@/constants";

interface Props {
  children: React.ReactNode;
  roles?: UserRole[]; // if omitted, just being logged in is enough
}

export function AuthGuard({ children, roles }: Props) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = !!user && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    } else if (roles && !roles.includes(user.role)) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isPending, user, roles, router, pathname]);

  if (isPending || !allowed) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4 p-8">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}