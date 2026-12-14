import {
  BarChart3,
  Boxes,
  ClipboardList,
  Heart,
  Package,
  PlusCircle,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/constants";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const PUBLIC_NAV: { label: string; href: string }[] = [
  { label: "Home", href: "/" },
  { label: "Equipment", href: "/equipment" },
  { label: "About", href: "/about" },
];

export const DASHBOARD_NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "My Rentals", href: "/dashboard/customer/my-rentals", icon: ClipboardList },
    { label: "Favorites", href: "/dashboard/customer/favorites", icon: Heart },
    { label: "Profile", href: "/dashboard/customer/profile", icon: User },
  ],
  owner: [
    { label: "Analytics", href: "/dashboard/owner/analytics", icon: BarChart3 },
    { label: "Add Equipment", href: "/dashboard/owner/add-equipment", icon: PlusCircle },
    { label: "My Equipment", href: "/dashboard/owner/my-equipment", icon: Package },
    { label: "Equipment Rentals", href: "/dashboard/owner/rentals", icon: ClipboardList },
    { label: "My Profile", href: "/dashboard/owner/profile", icon: User },
  ],
  admin: [
    { label: "Analytics", href: "/dashboard/admin/analytics", icon: BarChart3 },
    { label: "All Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Equipment", href: "/dashboard/admin/equipment", icon: Boxes },
    { label: "All Rentals", href: "/dashboard/admin/rentals", icon: ClipboardList },
    { label: "My Profile", href: "/dashboard/admin/profile", icon: User },
  ],
};