"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { RentalsTable } from "@/components/dashboard/RentalsTable";
import { useAsync } from "@/hooks/useAsync";
import { bookingService } from "@/services/booking.service";

export default function OwnerRentalsPage() {
  const { data, loading, error, reload } = useAsync(() => bookingService.getOwnerBookings(), []);

  return (
    <>
      <PageHeader title="Equipment Rentals" description="All bookings for your equipment." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <RentalsTable variant="owner" rows={data?.data ?? []} loading={loading} />
      )}
    </>
  );
}