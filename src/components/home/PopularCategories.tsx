"use client";

import Link from "next/link";
import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { EQUIPMENT_CATEGORIES } from "@/constants";
import { CATEGORY_ICONS } from "@/constants/home";

export function PopularCategories() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading title="Popular Categories" subtitle="Pick a category that suits your needs." />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {EQUIPMENT_CATEGORIES.map((cat, i) => {
            const Icon = CATEGORY_ICONS[cat];
            return (
              <Reveal key={cat} delay={i * 0.05}>
                <Link
                  href={`/equipment?category=${encodeURIComponent(cat)}`}
                  className="group flex flex-col items-center gap-3 rounded-2xl border bg-brand-offwhite p-6 text-center transition hover:-translate-y-1 hover:border-brand-orange hover:shadow-md"
                >
                  <div className="rounded-xl bg-brand-orange/15 p-3 transition group-hover:bg-brand-orange">
                    <Icon className="h-7 w-7 text-brand-orange group-hover:text-brand-navy" />
                  </div>
                  <span className="text-sm font-semibold text-brand-navy">{cat}</span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}