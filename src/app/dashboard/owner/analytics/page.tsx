"use client";

import { Banknote, CircleCheck, Package,  } from "lucide-react";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { MonthlyChart } from "@/components/dashboard/MonthlyChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsync } from "@/hooks/useAsync";
import { analyticsService } from "@/services/analytics.service";
import { formatCurrency } from "@/utils/format";

export default function OwnerAnalyticsPage() {
  const { data, loading, error, reload } = useAsync(() => analyticsService.owner(), []);
  const stats = data?.data;

  return (
    <>
      <PageHeader title="Analytics" description="How your equipment is performing." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard title="Total Listed Equipment" value={stats.totalListed} icon={Package} />
            <StatCard title="Completed Rentals" value={stats.completedRentals} icon={CircleCheck} />
            <StatCard title="Total Earnings" value={formatCurrency(stats.totalEarnings)} icon={Banknote} />
          </div>
          <MonthlyChart title="Monthly Earnings" data={stats.monthlyEarnings} dataKey="earnings" />
        </div>
      )}
    </>
  );
}