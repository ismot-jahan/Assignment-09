"use client";

import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/utils/format";
import type { Booking } from "@/types";
import { DataTable, type Column } from "./DataTable";

interface Props {
  rows: Booking[];
  loading: boolean;
  variant: "customer" | "owner" | "admin";
  onPay?: (booking: Booking) => void;
  payingId?: string | null;
}

const person = (name?: string, email?: string) => (
  <div>
    <p className="font-medium">{name ?? "N/A"}</p>
    <p className="text-xs text-muted-foreground">{email}</p>
  </div>
);

const duration = (b: Booking) => (
  <span className="whitespace-nowrap">
    {formatDate(b.startDate)} - {formatDate(b.endDate)}
  </span>
);

export function RentalsTable({ rows, loading, variant, onPay, payingId }: Props) {
  const equipment: Column<Booking> = { header: "Equipment", cell: (b) => <span className="font-medium">{b.equipmentName}</span> };
  const amount: Column<Booking> = { header: "Amount", cell: (b) => formatCurrency(b.totalAmount) };
  const payment: Column<Booking> = { header: "Payment", cell: (b) => <StatusBadge status={b.paymentStatus} /> };
  const status: Column<Booking> = { header: "Status", cell: (b) => <StatusBadge status={b.bookingStatus} /> };

  const columnsByVariant: Record<Props["variant"], Column<Booking>[]> = {
    customer: [
      equipment,
      { header: "Start", cell: (b) => formatDate(b.startDate) },
      { header: "End", cell: (b) => formatDate(b.endDate) },
      { header: "Booked On", cell: (b) => formatDate(b.createdAt) },
      { header: "Total", cell: (b) => formatCurrency(b.totalAmount) },
      payment,
      status,
      {
        header: "Action",
        cell: (b) =>
          b.paymentStatus !== "paid" && b.bookingStatus === "pending" && onPay ? (
            <Button
              size="sm"
              disabled={payingId === b._id}
              onClick={() => onPay(b)}
              className="bg-brand-orange text-brand-navy hover:bg-amber-500"
            >
              {payingId === b._id ? "..." : "Pay now"}
            </Button>
          ) : null,
      },
    ],
    owner: [
      {
        header: "Customer",
        cell: (b) => (
          <div>
            {person(b.customerName, b.customerEmail)}
            <p className="text-xs text-muted-foreground">{b.contactNumber}</p>
          </div>
        ),
      },
      equipment,
      { header: "Duration", cell: duration },
      { header: "Qty", cell: (b) => b.quantity },
      amount,
      payment,
      status,
    ],
    admin: [
      { header: "Customer", cell: (b) => person(b.customerName, b.customerEmail) },
      { header: "Owner", cell: (b) => b.ownerName ?? "N/A" },
      equipment,
      { header: "Duration", cell: duration },
      amount,
      payment,
      status,
    ],
  };

  return (
    <DataTable
      columns={columnsByVariant[variant]}
      rows={rows}
      loading={loading}
      rowKey={(b) => b._id}
      emptyTitle="No rentals found"
      emptyDescription="Bookings will appear here."
    />
  );
}