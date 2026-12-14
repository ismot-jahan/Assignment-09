"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Heart, MapPin } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/ErrorState";
import { SafeImage } from "@/components/common/SafeImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsync } from "@/hooks/useAsync";
import { cn } from "@/lib/utils";
import { equipmentService } from "@/services/equipment.service";
import { favoriteService } from "@/services/favorite.service";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency } from "@/utils/format";
import { RENTAL_UNIT } from "@/utils/rental";
import { BookingModal } from "./BookingModal";

export function EquipmentDetails() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useAsync(() => equipmentService.getById(id), [id]);
  const favorites = useAsync(() => favoriteService.getAll(), []);

  const [override, setOverride] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const equipment = data?.data;
  const favoriteIds = favorites.data?.data.map((f) => f.equipmentId) ?? [];
  const isFavorite = override ?? favoriteIds.includes(id);

  async function toggleFavorite() {
    setBusy(true);
    try {
      if (isFavorite) {
        await favoriteService.remove(id);
        setOverride(false);
        toast.success("Removed from favorites");
      } else {
        await favoriteService.add(id);
        setOverride(true);
        toast.success("Added to favorites");
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error || !equipment) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error ?? "Could not load the equipment"} onRetry={reload} />
      </div>
    );
  }

  const available = equipment.quantity > 0;
  const info = [
    ["Brand", equipment.brand],
    ["Model", equipment.model],
    ["Condition", equipment.condition],
    ["Rental type", equipment.rentalType],
    ["Available quantity", String(equipment.quantity)],
    ["Location", equipment.location],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border bg-slate-100">
          <SafeImage src={equipment.image} alt={equipment.name} fill className="object-cover" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{equipment.category}</Badge>
            <Badge className={available ? "bg-green-600 text-white" : "bg-red-600 text-white"}>
              {available ? "Available" : "Unavailable"}
            </Badge>
          </div>
          <h1 className="mt-3 text-3xl font-bold text-brand-navy">{equipment.name}</h1>
          <p className="mt-2 flex items-center gap-1 text-brand-slate">
            <MapPin className="h-4 w-4" /> {equipment.location}
          </p>
          <p className="mt-4">
            <span className="text-3xl font-extrabold text-brand-navy">
              {formatCurrency(equipment.price)}
            </span>
            <span className="text-brand-slate"> / {RENTAL_UNIT[equipment.rentalType]}</span>
          </p>
          <p className="mt-4 leading-relaxed text-brand-slate">{equipment.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border bg-white p-4 text-sm">
            {info.map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold text-brand-navy">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex gap-3">
            <Button
              size="lg"
              disabled={!available}
              onClick={() => setBookingOpen(true)}
              className="flex-1 bg-brand-orange text-brand-navy hover:bg-amber-500"
            >
              {available ? "Book Now" : "Out of stock"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              disabled={busy}
              onClick={toggleFavorite}
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart className={cn("h-5 w-5", isFavorite && "fill-red-500 text-red-500")} />
              <span className="hidden sm:inline">{isFavorite ? "Saved" : "Save"}</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-semibold text-brand-navy">Owner Information</h2>
          <p className="mt-3 font-medium">{equipment.ownerName ?? "N/A"}</p>
          <p className="text-sm text-brand-slate">{equipment.ownerEmail}</p>
        </section>
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-semibold text-brand-navy">Rental Terms & Conditions</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-brand-slate">
            {equipment.terms}
          </p>
        </section>
      </div>

      <BookingModal equipment={equipment} open={bookingOpen} onOpenChange={setBookingOpen} />
    </div>
  );
}