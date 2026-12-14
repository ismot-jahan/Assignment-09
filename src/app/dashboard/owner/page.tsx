import { redirect } from "next/navigation";

export default function OwnerHome() {
  redirect("/dashboard/owner/analytics");
}
