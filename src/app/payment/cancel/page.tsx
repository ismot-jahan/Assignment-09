import Link from "next/link";
import type { Metadata } from "next";
import { CircleX } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Payment Cancelled" };

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <CircleX className="h-16 w-16 text-red-500" />
      <h1 className="mt-4 text-2xl font-bold text-brand-navy">Payment cancelled</h1>
      <p className="mt-2 text-brand-slate">
        No money was charged. Your booking is still pending — you can pay later from My Rentals.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild variant="outline">
          <Link href="/equipment">Browse Equipment</Link>
        </Button>
        <Button asChild className="bg-brand-navy text-white hover:bg-brand-slate">
          <Link href="/dashboard/customer/my-rentals">My Rentals</Link>
        </Button>
      </div>
    </div>
  );
}