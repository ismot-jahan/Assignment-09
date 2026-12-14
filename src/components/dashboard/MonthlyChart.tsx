import { EmptyState } from "@/components/common/EmptyState";
import { formatCurrency } from "@/utils/format";
import type { MonthlyStat } from "@/services/analytics.service";

interface Props {
  title: string;
  data: MonthlyStat[];
  dataKey: "bookings" | "earnings";
}

// Simple CSS bar chart — the repo has no charting library.
export function MonthlyChart({ title, data, dataKey }: Props) {
  const values = data.map((d) => d[dataKey] ?? 0);
  const max = Math.max(...values, 0);

  if (data.length === 0 || max === 0) {
    return (
      <div className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-brand-navy">{title}</h2>
        <EmptyState title="No data yet" description="Bookings will appear in this chart." />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="mb-4 font-semibold text-brand-navy">{title}</h2>
      <div className="flex h-56 items-end gap-2 sm:gap-3">
        {data.map((d, i) => {
          const value = d[dataKey] ?? 0;
          const height = Math.max((value / max) * 100, value > 0 ? 3 : 0);
          return (
            <div
              key={`${d.month}-${i}`}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="w-full truncate text-center text-[10px] font-medium text-brand-slate">
                {dataKey === "earnings" ? formatCurrency(value) : value}
              </span>
              <div
                className="w-full rounded-t-md bg-brand-orange"
                style={{ height: `${height}%` }}
                title={`${d.month}: ${dataKey === "earnings" ? formatCurrency(value) : value}`}
              />
              <span className="w-full truncate text-center text-xs text-brand-slate">
                {d.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
