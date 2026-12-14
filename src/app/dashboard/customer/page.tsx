import { redirect } from "next/navigation";

export default function CustomerHome() {
  redirect("/dashboard/customer/my-rentals");
}