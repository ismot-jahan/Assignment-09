import type { Metadata } from "next";
import { EquipmentDetails } from "@/components/equipment/EquipmentDetails";

export const metadata: Metadata = { title: "Equipment Details" };

export default function EquipmentDetailsPage() {
  return <EquipmentDetails />;
}