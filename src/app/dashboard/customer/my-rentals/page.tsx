"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { RentalsTable } from "@/components/dashboard/RentalsTable";
import { useAsync } from "@/hooks/useAsync";
import { bookingService } from "@/services/booking.service";
import { paymentService } from "@/services/payment.service";
import { getErrorMessage } from "@/utils/error";
import type { Booking } from "@/types";

export default function MyRentalsPage() {
  const { data, loading, error, reload } = useAsync(() => bookingService.getMyRentals(), []);
  const [payingId, setPayingId] = useState<string | null>(null);

  async function pay(booking: Booking) {
    setPayingId(booking._id);
    try {
      const session = await paymentService.createCheckoutSession(booking._id);
      window.location.assign(session.data.url);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not create a payment session"));
      setPayingId(null);
    }
  }

  return (
    <>
      <PageHeader title="My Rentals" description="All your bookings will appear here." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <RentalsTable
          variant="customer"
          rows={data?.data ?? []}
          loading={loading}
          onPay={pay}
          payingId={payingId}
        />
      )}
    </>
  );
}
