"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { bookingSchema, type BookingValues } from "@/lib/validations/booking";
import { bookingService } from "@/services/booking.service";
import { paymentService } from "@/services/payment.service";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency } from "@/utils/format";
import {
  calculateTotal,
  getRentalDays,
  getRentalUnits,
  RENTAL_UNIT,
} from "@/utils/rental";
import type { Equipment } from "@/types";

interface Props {
  equipment: Equipment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BookingModal({ equipment, open, onOpenChange }: Props) {
  const { user } = useAuth();
  const today = new Date().toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      quantity: 1,
      contactNumber: user?.phone ?? "",
      deliveryAddress: user?.address ?? "",
      notes: "",
    },
  });

  const [startDate, endDate, quantity] = useWatch({
    control,
    name: ["startDate", "endDate", "quantity"],
  });

  const days = getRentalDays(startDate, endDate);
  const units = getRentalUnits(days, equipment.rentalType);
  const total = calculateTotal(
    equipment.price,
    equipment.rentalType,
    startDate,
    endDate,
    Number.isFinite(quantity) ? quantity : 0
  );

  async function onSubmit(values: BookingValues) {
    if (values.quantity > equipment.quantity) {
      setError("quantity", { message: `Maximum ${equipment.quantity} available` });
      return;
    }
    try {
      // 1. Create a pending booking (server checks availability)
      const booking = await bookingService.create({
        equipmentId: equipment._id,
        ...values,
      });
      // 2. Stripe Checkout session
      const session = await paymentService.createCheckoutSession(booking.data._id);
      // 3. Redirect to Stripe
      window.location.assign(session.data.url);
    } catch (err) {
      toast.error(getErrorMessage(err, "Booking failed"));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Book {equipment.name}</DialogTitle>
          <DialogDescription>
            {formatCurrency(equipment.price)} per {RENTAL_UNIT[equipment.rentalType]} ·{" "}
            {equipment.quantity} available
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">Start date</Label>
              <Input id="startDate" type="date" min={today} {...register("startDate")} />
              {errors.startDate && (
                <p className="text-xs text-red-600">{errors.startDate.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">End date</Label>
              <Input
                id="endDate"
                type="date"
                min={startDate || today}
                {...register("endDate")}
              />
              {errors.endDate && (
                <p className="text-xs text-red-600">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min={1}
              max={equipment.quantity}
              {...register("quantity", { valueAsNumber: true })}
            />
            {errors.quantity && (
              <p className="text-xs text-red-600">{errors.quantity.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contactNumber">Contact number</Label>
            <Input id="contactNumber" type="tel" placeholder="01XXXXXXXXX" {...register("contactNumber")} />
            {errors.contactNumber && (
              <p className="text-xs text-red-600">{errors.contactNumber.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="deliveryAddress">Delivery address</Label>
            <Textarea id="deliveryAddress" rows={2} {...register("deliveryAddress")} />
            {errors.deliveryAddress && (
              <p className="text-xs text-red-600">{errors.deliveryAddress.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Additional notes (optional)</Label>
            <Textarea id="notes" rows={2} {...register("notes")} />
          </div>

          <div className="rounded-xl bg-brand-offwhite p-4 text-sm">
            <div className="flex justify-between text-brand-slate">
              <span>Duration</span>
              <span>
                {days} day(s) = {units} {RENTAL_UNIT[equipment.rentalType]}(s)
              </span>
            </div>
            <div className="mt-2 flex justify-between text-base font-bold text-brand-navy">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand-orange text-brand-navy hover:bg-amber-500"
          >
            {isSubmitting ? "Redirecting to payment..." : "Confirm & Pay"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}