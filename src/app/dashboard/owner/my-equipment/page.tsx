"use client";

import Link from "next/link";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { EquipmentTable } from "@/components/dashboard/EquipmentTable";
import { Button } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { equipmentService } from "@/services/equipment.service";

export default function MyEquipmentPage() {
  const { data, loading, error, reload } = useAsync(() => equipmentService.getMine(), []);

  return (
    <>
      <PageHeader
        title="My Equipment"
        description="All the equipment you've listed."
        action={
          <Button asChild className="bg-brand-orange text-brand-navy hover:bg-amber-500">
            <Link href="/dashboard/owner/add-equipment">Add Equipment</Link>
          </Button>
        }
      />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <EquipmentTable
          mode="owner"
          rows={data?.data ?? []}
          loading={loading}
          editHref={(id) => `/dashboard/owner/my-equipment/${id}/edit`}
          onChanged={reload}
        />
      )}
    </>
  );
}