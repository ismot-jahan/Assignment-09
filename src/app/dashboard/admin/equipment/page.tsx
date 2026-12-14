"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { EquipmentTable } from "@/components/dashboard/EquipmentTable";
import { useAsync } from "@/hooks/useAsync";
import { equipmentService } from "@/services/equipment.service";

export default function AdminEquipmentPage() {
  const { data, loading, error, reload } = useAsync(() => equipmentService.getAllForAdmin(), []);

  return (
    <>
      <PageHeader title="All Equipment" description="Approve, reject, update, or delete equipment." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <EquipmentTable
          mode="admin"
          rows={data?.data ?? []}
          loading={loading}
          editHref={(id) => `/dashboard/admin/equipment/${id}/edit`}
          onChanged={reload}
        />
      )}
    </>
  );
}
