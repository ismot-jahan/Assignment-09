import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentSuccess } from "@/components/common/PaymentSuccess";

export const metadata: Metadata = { title: "Payment Success" };

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <PaymentSuccess />
    </Suspense>
  );
}