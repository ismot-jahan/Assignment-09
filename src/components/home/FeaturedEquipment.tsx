"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { EquipmentGrid } from "@/components/equipment/EquipmentGrid";
import { useAsync } from "@/hooks/useAsync";
import { equipmentService } from "@/services/equipment.service";

export function FeaturedEquipment() {
  const { data, loading, error, reload } = useAsync(() => equipmentService.getFeatured(), []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <SectionHeading
        title="Featured Equipment"
        subtitle="A hand-picked selection of our approved equipment."
        href="/equipment"
      />
      <Reveal>
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <EquipmentGrid
            items={(data?.data ?? []).slice(0, 6)}
            loading={loading}
            emptyTitle="No featured equipment yet"
            emptyDescription="They'll appear here once an admin approves equipment."
          />
        )}
      </Reveal>
    </section>
  );
}