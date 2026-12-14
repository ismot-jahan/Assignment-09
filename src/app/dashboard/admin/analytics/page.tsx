"use client";

import { Banknote, CircleCheck, Clock, Package, ShoppingCart, Users } from "lucide-react";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { MonthlyChart } from "@/components/dashboard/MonthlyChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsync } from "@/hooks/useAsync";
import { analyticsService } from "@/services/analytics.service";
import { formatCurrency } from "@/utils/format";

export default function AdminAnalyticsPage() {
  const { data, loading, error, reload } = useAsync(() => analyticsService.admin(), []);
  const stats = data?.data;

  return (
    <>
      <PageHeader title="Analytics" description="An overview of the entire platform." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
            <StatCard title="Total Equipment" value={stats.totalEquipment} icon={Package} />
            <StatCard title="Total Bookings" value={stats.totalBookings} icon={ShoppingCart} />
            <StatCard title="Pending Approvals" value={stats.pendingApprovals} icon={Clock} />
            <StatCard title="Completed Rentals" value={stats.completedRentals} icon={CircleCheck} />
            <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} icon={Banknote} />
          </div>
          <MonthlyChart title="Monthly Booking Statistics" data={stats.monthlyBookings} dataKey="bookings" />
        </div>
      )}
    </>
  );
}
