"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { EquipmentForm } from "@/components/equipment/EquipmentForm";
import { equipmentService } from "@/services/equipment.service";
import { getErrorMessage } from "@/utils/error";

export default function AddEquipmentPage() {
  const router = useRouter();

  return (
    <>
      <PageHeader title="Add Equipment" description="List new equipment. It goes live once an admin approves it." />
      <EquipmentForm
        submitLabel="Add Equipment"
        onSubmit={async (values) => {
          try {
            await equipmentService.create(values);
            toast.success("Equipment submitted for approval");
            router.push("/dashboard/owner/my-equipment");
          } catch (err) {
            toast.error(getErrorMessage(err, "Could not add equipment"));
          }
        }}
      />
    </>
  );
}