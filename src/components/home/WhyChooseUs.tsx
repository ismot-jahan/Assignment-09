import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { FEATURES } from "@/constants/home";

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <SectionHeading title="Why Choose Us" subtitle="The rental process is simple, safe, and transparent." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.08}>
            <div className="h-full rounded-2xl border bg-white p-6 shadow-sm">
              <Icon className="h-8 w-8 text-brand-orange" />
              <h3 className="mt-4 font-semibold text-brand-navy">{title}</h3>
              <p className="mt-2 text-sm text-brand-slate">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}