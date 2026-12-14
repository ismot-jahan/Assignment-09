"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { EquipmentGrid } from "@/components/equipment/EquipmentGrid";
import { useAsync } from "@/hooks/useAsync";
import { equipmentService } from "@/services/equipment.service";
import { favoriteService } from "@/services/favorite.service";
import type { Equipment } from "@/types";

export default function FavoritesPage() {
  // If the backend doesn't populate the equipment, fetch it by id instead.
  const { data, loading, error, reload } = useAsync(async () => {
    const res = await favoriteService.getAll();
    const settled = await Promise.allSettled(
      res.data.map((f) =>
        f.equipment
          ? Promise.resolve(f.equipment)
          : equipmentService.getById(f.equipmentId).then((r) => r.data)
      )
    );
    return settled
      .filter((s): s is PromiseFulfilledResult<Equipment> => s.status === "fulfilled")
      .map((s) => s.value);
  }, []);

  return (
    <>
      <PageHeader title="Favorites" description="Your favorite equipment." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <EquipmentGrid
          items={data ?? []}
          loading={loading}
          emptyTitle="No favorites yet"
          emptyDescription="Browse equipment and click the heart to add it to your favorites."
        />
      )}
    </>
  );
}
