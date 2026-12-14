import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Props {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}

export function SectionHeading({ title, subtitle, href, linkLabel = "View all" }: Props) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-brand-navy md:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 max-w-xl text-brand-slate">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="hidden items-center gap-1 text-sm font-semibold text-brand-orange hover:underline sm:flex"
        >
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}