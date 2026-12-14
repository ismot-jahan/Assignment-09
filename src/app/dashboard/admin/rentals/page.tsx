"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { RentalsTable } from "@/components/dashboard/RentalsTable";
import { useAsync } from "@/hooks/useAsync";
import { bookingService } from "@/services/booking.service";

export default function AdminRentalsPage() {
  const { data, loading, error, reload } = useAsync(() => bookingService.getAdminBookings(), []);

  return (
    <>
      <PageHeader title="All Rentals" description="Every rental record on the platform." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <RentalsTable variant="admin" rows={data?.data ?? []} loading={loading} />
      )}
    </>
  );
}