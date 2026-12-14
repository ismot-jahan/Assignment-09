import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { STEPS } from "@/constants/home";

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <SectionHeading title="How It Works" subtitle="Rent equipment in just four steps." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.1}>
            <div className="relative rounded-2xl border bg-white p-6 text-center shadow-sm">
              <span className="absolute -top-3 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full bg-brand-orange text-sm font-bold text-brand-navy">
                {i + 1}
              </span>
              <Icon className="mx-auto mt-2 h-9 w-9 text-brand-navy" />
              <h3 className="mt-4 font-semibold text-brand-navy">{title}</h3>
              <p className="mt-2 text-sm text-brand-slate">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}