"use client";

import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsync } from "@/hooks/useAsync";
import { equipmentService } from "@/services/equipment.service";
import { getErrorMessage } from "@/utils/error";
import { EquipmentForm } from "./EquipmentForm";

export function EditEquipment({ scope }: { scope: "owner" | "admin" }) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const backHref =
    scope === "owner" ? "/dashboard/owner/my-equipment" : "/dashboard/admin/equipment";

  const { data, loading, error, reload } = useAsync(
    () => (scope === "owner" ? equipmentService.getMine() : equipmentService.getAllForAdmin()),
    [scope]
  );
  const equipment = data?.data.find((e) => e._id === id);

  if (loading) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!equipment) return <EmptyState title="Equipment not found" />;

  return (
    <>
      <PageHeader title="Update Equipment" description={equipment.name} />
      <EquipmentForm
        initial={equipment}
        submitLabel="Update Equipment"
        onSubmit={async (values) => {
          try {
            await equipmentService.update(id, values);
            toast.success("Equipment updated");
            router.push(backHref);
          } catch (err) {
            toast.error(getErrorMessage(err, "Update failed"));
          }
        }}
      />
    </>
  );
}