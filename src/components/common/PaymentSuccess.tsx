"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bookingService } from "@/services/booking.service";
import { formatCurrency } from "@/utils/format";
import type { Booking } from "@/types";

const MAX_TRIES = 10;

export function PaymentSuccess() {
  const bookingId = useSearchParams().get("booking_id");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    let cancelled = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;

    // Check every 3 seconds until the webhook arrives
    const check = async () => {
      try {
        const res = await bookingService.getMyRentals();
        const found = res.data.find((b) => b._id === bookingId);
        if (!cancelled && found) {
          setBooking(found);
          if (found.paymentStatus === "paid") return;
        }
      } catch {
        // on a network error, try again
      }
      tries++;
      if (cancelled) return;
      if (tries >= MAX_TRIES) {
        setTimedOut(true);
        return;
      }
      timer = setTimeout(check, 3000);
    };

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [bookingId]);

  const paid = booking?.paymentStatus === "paid";

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      {paid ? (
        <>
          <CircleCheck className="h-16 w-16 text-green-600" />
          <h1 className="mt-4 text-2xl font-bold text-brand-navy">Payment confirmed!</h1>
          <p className="mt-2 text-brand-slate">
            {booking?.equipmentName} · {formatCurrency(booking?.totalAmount ?? 0)}
          </p>
        </>
      ) : timedOut ? (
        <>
          <h1 className="text-2xl font-bold text-brand-navy">Confirmation is taking a moment</h1>
          <p className="mt-2 text-brand-slate">
            Once the payment is confirmed, the status will update in My Rentals. Check back in a bit.
          </p>
        </>
      ) : (
        <>
          <LoaderCircle className="h-12 w-12 animate-spin text-brand-orange" />
          <h1 className="mt-4 text-2xl font-bold text-brand-navy">Confirming payment...</h1>
          <p className="mt-2 text-brand-slate">Please don&apos;t close this page — wait a moment.</p>
        </>
      )}

      <Button asChild className="mt-8 bg-brand-navy text-white hover:bg-brand-slate">
        <Link href="/dashboard/customer/my-rentals">View My Rentals</Link>
      </Button>
    </div>
  );
}