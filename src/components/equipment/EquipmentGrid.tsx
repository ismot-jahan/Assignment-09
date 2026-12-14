import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { EquipmentCard } from "./EquipmentCard";
import type { Equipment } from "@/types";

interface Props {
  items: Equipment[];
  loading?: boolean;
  skeletonCount?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function EquipmentGrid({
  items,
  loading,
  skeletonCount = 6,
  emptyTitle = "No equipment found",
  emptyDescription = "Change your filters and try again.",
}: Props) {
  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className="space-y-3 rounded-2xl border bg-white p-0">
            <Skeleton className="aspect-[4/3] w-full rounded-b-none" />
            <div className="space-y-3 p-4">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <EquipmentCard key={item._id} equipment={item} />
      ))}
    </div>
  );
}