"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { EquipmentGrid } from "@/components/equipment/EquipmentGrid";
import { useAsync } from "@/hooks/useAsync";
import { equipmentService } from "@/services/equipment.service";

export function RecentEquipment() {
  const { data, loading, error, reload } = useAsync(
    () => equipmentService.getAll({ sort: "newest", limit: 6 }),
    []
  );

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading title="Recently Added" subtitle="Freshly added equipment." href="/equipment" />
        <Reveal>
          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <EquipmentGrid items={data?.data ?? []} loading={loading} />
          )}
        </Reveal>
      </div>
    </section>
  );
}