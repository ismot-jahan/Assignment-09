import { Star } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { REVIEWS } from "@/constants/home";
import { cn } from "@/lib/utils";

export function CustomerReviews() {
  return (
    <section className="bg-brand-navy py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="[&_h2]:text-white [&_p]:text-slate-300">
          <SectionHeading title="What Our Customers Say" subtitle="Real experiences from real customers." />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} delay={i * 0.08}>
              <figure className="flex h-full flex-col rounded-2xl bg-white/10 p-6 backdrop-blur">
                <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className={cn("h-4 w-4", s < r.rating ? "fill-brand-orange text-brand-orange" : "text-slate-500")}
                    />
                  ))}
                </div>
                <blockquote className="mt-3 flex-1 text-sm text-slate-200">{r.text}</blockquote>
                <figcaption className="mt-4">
                  <p className="font-semibold text-white">{r.name}</p>
                  <p className="text-xs text-slate-400">{r.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}