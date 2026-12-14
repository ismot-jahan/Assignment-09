import { PackageOpen, type LucideIcon } from "lucide-react";

interface Props {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon: Icon = PackageOpen, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
      <div className="rounded-full bg-brand-orange/15 p-4">
        <Icon className="h-8 w-8 text-brand-orange" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-brand-navy">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-brand-slate">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}