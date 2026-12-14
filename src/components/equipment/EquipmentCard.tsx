import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SafeImage } from "@/components/common/SafeImage";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/format";
import { RENTAL_UNIT } from "@/utils/rental";
import type { Equipment } from "@/types";

interface Props {
  equipment: Equipment;
  action?: React.ReactNode; // extra button in the top-right (e.g. remove from favorites)
}

export function EquipmentCard({ equipment, action }: Props) {
  const available = equipment.quantity > 0;

  return (
    <Card className="group relative flex h-full flex-col gap-0 overflow-hidden rounded-2xl py-0 shadow-sm transition hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full bg-slate-100">
        <SafeImage
          src={equipment.image}
          alt={equipment.name}
          fill
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        <Badge
          className={cn(
            "absolute left-3 top-3",
            available ? "bg-green-600 text-white" : "bg-red-600 text-white"
          )}
        >
          {available ? "Available" : "Unavailable"}
        </Badge>
        {action && <div className="absolute right-3 top-3">{action}</div>}
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-orange">
          {equipment.category}
        </p>
        <h3 className="line-clamp-1 text-lg font-semibold text-brand-navy">{equipment.name}</h3>
        <p className="flex items-center gap-1 text-sm text-brand-slate">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="line-clamp-1">{equipment.location}</span>
        </p>
        <p>
          <span className="text-xl font-bold text-brand-navy">{formatCurrency(equipment.price)}</span>
          <span className="text-sm text-brand-slate"> / {RENTAL_UNIT[equipment.rentalType]}</span>
        </p>
        <Button asChild className="mt-auto w-full bg-brand-navy text-white hover:bg-brand-slate">
          <Link href={`/equipment/${equipment._id}`}>View Details</Link>
        </Button>
      </CardContent>
    </Card>
  );
}