"use client";

import { SafeImage } from "@/components/common/SafeImage";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/utils/format";
import { RENTAL_UNIT } from "@/utils/rental";
import type { Equipment } from "@/types";

interface Props {
  equipment: Equipment | null;
  onClose: () => void;
}

export function EquipmentDetailsDialog({ equipment, onClose }: Props) {
  return (
    <Dialog open={!!equipment} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        {equipment && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {equipment.name} <StatusBadge status={equipment.status} />
              </DialogTitle>
              <DialogDescription>
                {equipment.category} · {equipment.location}
              </DialogDescription>
            </DialogHeader>

            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-100">
              <SafeImage src={equipment.image} alt={equipment.name} fill className="object-cover" />
            </div>

            <p className="text-sm text-brand-slate">{equipment.description}</p>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Price</dt>
                <dd className="font-semibold">
                  {formatCurrency(equipment.price)} / {RENTAL_UNIT[equipment.rentalType]}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Quantity</dt>
                <dd className="font-semibold">{equipment.quantity}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Brand / Model</dt>
                <dd className="font-semibold">
                  {equipment.brand} {equipment.model}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Condition</dt>
                <dd className="font-semibold">{equipment.condition}</dd>
              </div>
            </dl>

            <div>
              <p className="text-sm font-semibold text-brand-navy">Rental terms</p>
              <p className="mt-1 whitespace-pre-line text-sm text-brand-slate">{equipment.terms}</p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}