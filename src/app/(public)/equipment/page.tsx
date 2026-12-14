import { Suspense } from "react";
import type { Metadata } from "next";
import { EquipmentBrowser } from "@/components/equipment/EquipmentBrowser";
import { EquipmentGrid } from "@/components/equipment/EquipmentGrid";

export const metadata: Metadata = { title: "All Equipment" };

export default function EquipmentPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-bold text-brand-navy">All Equipment</h1>
      <p className="mb-8 mt-2 text-brand-slate">Search, filter, and sort to find your equipment.</p>
      {/* useSearchParams needs Suspense */}
      <Suspense fallback={<EquipmentGrid items={[]} loading />}>
        <EquipmentBrowser />
      </Suspense>
    </div>
  );
}