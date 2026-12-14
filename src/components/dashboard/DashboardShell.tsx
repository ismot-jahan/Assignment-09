"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { DASHBOARD_NAV } from "@/constants/nav";
import { getDashboardPath } from "@/utils/roles";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/constants";

function SidebarLinks({ role }: { role: UserRole }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {DASHBOARD_NAV[role].map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10",
            pathname.startsWith(href) && "bg-brand-orange text-brand-navy hover:bg-brand-orange"
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 px-3 text-lg font-extrabold text-white">
      <Wrench className="h-5 w-5 text-brand-orange" /> RentGear
    </Link>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-brand-offwhite">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 bg-brand-navy p-4 lg:flex">
        <Brand />
        <SidebarLinks role={user.role} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4">
          {/* Mobile sidebar */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open sidebar">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 bg-brand-navy p-4">
              <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
              <div className="mt-6 flex flex-col gap-6">
                <Brand />
                <SidebarLinks role={user.role} />
              </div>
            </SheetContent>
          </Sheet>

          <p className="hidden text-sm font-semibold capitalize text-brand-navy lg:block">
            {user.role} Dashboard
          </p>

          <div className="flex items-center gap-3">
            <Link
              href={`${getDashboardPath(user.role)}/profile`}
              className="flex items-center gap-3 rounded-lg px-2 py-1 transition hover:bg-slate-100"
            >
              <div className="text-right">
                <p className="text-sm font-semibold text-brand-navy">{user.name}</p>
                <p className="text-xs capitalize text-brand-slate">{user.role}</p>
              </div>
              <Avatar>
                <AvatarImage src={user.image ?? undefined} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Link>
            <Button variant="outline" size="icon" onClick={logout} aria-label="Logout">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}