"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Eye, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { SafeImage } from "@/components/common/SafeImage";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EquipmentDetailsDialog } from "@/components/equipment/EquipmentDetailsDialog";
import { Button } from "@/components/ui/button";
import { equipmentService } from "@/services/equipment.service";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency } from "@/utils/format";
import { RENTAL_UNIT } from "@/utils/rental";
import type { Equipment } from "@/types";
import { DataTable, type Column } from "./DataTable";

interface Props {
  rows: Equipment[];
  loading: boolean;
  mode: "owner" | "admin";
  editHref: (id: string) => string;
  onChanged: () => void;
}

export function EquipmentTable({ rows, loading, mode, editHref, onChanged }: Props) {
  const [viewing, setViewing] = useState<Equipment | null>(null);
  const [deleting, setDeleting] = useState<Equipment | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await equipmentService.remove(deleting._id);
      toast.success("Equipment deleted");
      setDeleting(null);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, "Delete failed"));
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(e: Equipment, status: "approved" | "rejected") {
    try {
      await equipmentService.updateStatus(e._id, status);
      toast.success(`Equipment ${status}`);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  const columns: Column<Equipment>[] = [
    {
      header: "Equipment",
      cell: (e) => (
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">
            <SafeImage src={e.image} alt="" fill className="object-cover" />
          </div>
          <span className="font-medium">{e.name}</span>
        </div>
      ),
    },
    { header: "Category", cell: (e) => e.category },
    ...(mode === "admin"
      ? [{ header: "Owner", cell: (e: Equipment) => e.ownerName ?? "N/A" }]
      : []),
    {
      header: "Price",
      cell: (e) => (
        <span className="whitespace-nowrap">
          {formatCurrency(e.price)} / {RENTAL_UNIT[e.rentalType]}
        </span>
      ),
    },
    { header: "Qty", cell: (e) => e.quantity },
    { header: "Status", cell: (e) => <StatusBadge status={e.status} /> },
    {
      header: "Actions",
      cell: (e) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" title="View details" aria-label="View details" onClick={() => setViewing(e)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Update" aria-label="Update" asChild>
            <Link href={editHref(e._id)}>
              <Pencil className="h-4 w-4" />
            </Link>
          </Button>
          {mode === "admin" && e.status !== "approved" && (
            <Button variant="ghost" size="icon" title="Approve" aria-label="Approve" onClick={() => setStatus(e, "approved")}>
              <Check className="h-4 w-4 text-green-600" />
            </Button>
          )}
          {mode === "admin" && e.status !== "rejected" && (
            <Button variant="ghost" size="icon" title="Reject" aria-label="Reject" onClick={() => setStatus(e, "rejected")}>
              <X className="h-4 w-4 text-amber-600" />
            </Button>
          )}
          <Button variant="ghost" size="icon" title="Delete" aria-label="Delete" onClick={() => setDeleting(e)}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        rowKey={(e) => e._id}
        emptyTitle="No equipment found"
        emptyDescription={mode === "owner" ? "Add new equipment from the Add Equipment page." : undefined}
      />
      <EquipmentDetailsDialog equipment={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete equipment?"
        description={`"${deleting?.name}" will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
      />
    </>
  );
}