import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
}

export function StatCard({ title, value, icon: Icon }: Props) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="flex items-center justify-between p-6">
        <div>
          <p className="text-sm text-brand-slate">{title}</p>
          <p className="mt-1 text-2xl font-bold text-brand-navy">{value}</p>
        </div>
        <div className="rounded-xl bg-brand-orange/15 p-3">
          <Icon className="h-6 w-6 text-brand-orange" />
        </div>
      </CardContent>
    </Card>
  );
}