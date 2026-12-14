import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-brand-navy">About RentGear</h1>
      <p className="mt-4 leading-relaxed text-brand-slate">
        RentGear is an equipment rental marketplace where owners list their equipment and
        customers can rent easily and safely. Every listing is verified by an admin, and payments run through Stripe.
      </p>
      <p className="mt-4 leading-relaxed text-brand-slate">
        Our goal: to give you the chance to finish the job you need done without having to buy expensive equipment.
      </p>
    </div>
  );
}