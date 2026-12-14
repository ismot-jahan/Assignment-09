interface Props {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">{title}</h1>
        {description && <p className="mt-1 text-sm text-brand-slate">{description}</p>}
      </div>
      {action}
    </div>
  );
}