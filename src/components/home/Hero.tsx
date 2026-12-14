"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EQUIPMENT_CATEGORIES } from "@/constants";
import { CATEGORY_ICONS } from "@/constants/home";

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/equipment?search=${encodeURIComponent(q)}` : "/equipment");
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-navy via-brand-navy to-brand-slate">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-orange/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-orange">
            Equipment Marketplace
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight text-white md:text-5xl">
            Rent the right equipment, <span className="text-brand-orange">exactly when you need it.</span>
          </h1>
          <p className="mt-4 max-w-lg text-slate-300">
            Construction, photography, agriculture, or events. Rent easily from trusted owners.
          </p>

          <form onSubmit={onSubmit} className="mt-8 flex max-w-lg gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Excavator, camera, generator..."
                className="h-12 bg-white pl-9"
                aria-label="Search equipment"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 bg-brand-orange text-brand-navy hover:bg-amber-500">
              Search
            </Button>
          </form>
        </motion.div>

        <motion.div
          className="hidden grid-cols-2 gap-4 md:grid"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {EQUIPMENT_CATEGORIES.slice(0, 4).map((cat, i) => {
            const Icon = CATEGORY_ICONS[cat];
            return (
              <motion.div
                key={cat}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, delay: i * 0.4 }}
                className="rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur"
              >
                <Icon className="h-8 w-8 text-brand-orange" />
                <p className="mt-3 font-semibold text-white">{cat}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}