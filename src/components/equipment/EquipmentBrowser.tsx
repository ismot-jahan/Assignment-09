"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import { equipmentService, type EquipmentQuery } from "@/services/equipment.service";
import { DEFAULT_FILTERS, FilterBar, type Filters } from "./FilterBar";
import { EquipmentGrid } from "./EquipmentGrid";

const LIMIT = 9;

export function EquipmentBrowser() {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    search: params.get("search") ?? "",
    category: params.get("category") ?? "all",
  }));

  const search = useDebounce(filters.search);
  const minPrice = useDebounce(filters.minPrice);
  const maxPrice = useDebounce(filters.maxPrice);

  const query: EquipmentQuery = {
    search: search || undefined,
    category: filters.category !== "all" ? filters.category : undefined,
    rentalType: filters.rentalType !== "all" ? filters.rentalType : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    availability:
      filters.availability === "all"
        ? undefined
        : (filters.availability as EquipmentQuery["availability"]),
    sort: filters.sort as EquipmentQuery["sort"],
    page: filters.page,
    limit: LIMIT,
  };

  const { data, loading, error, reload } = useAsync(
    () => equipmentService.getAll(query),
    [JSON.stringify(query)]
  );

  // Go back to page 1 when the filters change
  const update = (patch: Partial<Filters>) =>
    setFilters((f) => ({ ...f, page: 1, ...patch }));

  const total = data?.meta?.total ?? 0;
  const totalPages = data?.meta?.totalPages ?? 1;

  return (
    <>
      <FilterBar
        filters={filters}
        onChange={update}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          {!loading && (
            <p className="mb-4 text-sm text-brand-slate">{total} equipment found</p>
          )}
          <EquipmentGrid items={data?.data ?? []} loading={loading} skeletonCount={LIMIT} />
          <Pagination
            page={filters.page}
            totalPages={totalPages}
            onChange={(page) => {
              setFilters((f) => ({ ...f, page }));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </>
  );
}