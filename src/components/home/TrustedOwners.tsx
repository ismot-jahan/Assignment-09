"use client";

import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsync } from "@/hooks/useAsync";
import { equipmentService } from "@/services/equipment.service";

export function TrustedOwners() {
  const { data, loading } = useAsync(
    () => equipmentService.getAll({ sort: "newest", limit: 24 }),
    []
  );

  const owners = new Map<string, { name: string; count: number }>();
  (data?.data ?? []).forEach((e) => {
    const current = owners.get(e.ownerId);
    owners.set(e.ownerId, { name: e.ownerName ?? "Owner", count: (current?.count ?? 0) + 1 });
  });
  const list = Array.from(owners.entries()).slice(0, 4);

  if (!loading && list.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <SectionHeading title="Trusted Equipment Owners" subtitle="Owners who list their equipment on our platform." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
          : list.map(([_id, owner], i) => (
              <Reveal key={_id} delay={i * 0.08}>
                <div className="flex flex-col items-center rounded-2xl border bg-white p-6 text-center shadow-sm">
                  <Avatar className="h-14 w-14">
                    <AvatarFallback className="bg-brand-navy text-lg text-white">
                      {owner.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <p className="mt-3 font-semibold text-brand-navy">{owner.name}</p>
                  <p className="text-xs text-brand-slate">{owner.count} listed equipment</p>
                </div>
              </Reveal>
            ))}
      </div>
    </section>
  );
}