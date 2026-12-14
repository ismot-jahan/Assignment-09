"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EQUIPMENT_CATEGORIES, RENTAL_TYPES } from "@/constants";

export interface Filters {
  search: string;
  category: string;
  rentalType: string;
  minPrice: string;
  maxPrice: string;
  availability: string;
  sort: string;
  page: number;
}

export const DEFAULT_FILTERS: Filters = {
  search: "",
  category: "all",
  rentalType: "all",
  minPrice: "",
  maxPrice: "",
  availability: "all",
  sort: "newest",
  page: 1,
};

interface Props {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  onReset: () => void;
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full bg-white" aria-label={placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FilterBar({ filters, onChange, onReset }: Props) {
  return (
    <div className="mb-8 space-y-4 rounded-2xl border bg-white p-4 shadow-sm">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search by equipment name or location..."
          className="pl-9"
          aria-label="Search equipment"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FilterSelect
          value={filters.category}
          onChange={(v) => onChange({ category: v })}
          placeholder="Category"
          options={[
            { value: "all", label: "All categories" },
            ...EQUIPMENT_CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
        />
        <FilterSelect
          value={filters.rentalType}
          onChange={(v) => onChange({ rentalType: v })}
          placeholder="Rental type"
          options={[
            { value: "all", label: "All rental types" },
            ...RENTAL_TYPES.map((t) => ({ value: t, label: t })),
          ]}
        />
        <FilterSelect
          value={filters.availability}
          onChange={(v) => onChange({ availability: v })}
          placeholder="Availability"
          options={[
            { value: "all", label: "Any availability" },
            { value: "available", label: "Available" },
            { value: "unavailable", label: "Unavailable" },
          ]}
        />
        <FilterSelect
          value={filters.sort}
          onChange={(v) => onChange({ sort: v })}
          placeholder="Sort by"
          options={[
            { value: "newest", label: "Recently added" },
            { value: "price_asc", label: "Price: low to high" },
            { value: "price_desc", label: "Price: high to low" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="number"
          min={0}
          value={filters.minPrice}
          onChange={(e) => onChange({ minPrice: e.target.value })}
          placeholder="Min price"
          className="w-32"
          aria-label="Minimum price"
        />
        <span className="text-muted-foreground">-</span>
        <Input
          type="number"
          min={0}
          value={filters.maxPrice}
          onChange={(e) => onChange({ maxPrice: e.target.value })}
          placeholder="Max price"
          className="w-32"
          aria-label="Maximum price"
        />
        <Button variant="ghost" onClick={onReset} className="ml-auto">
          <X className="mr-1 h-4 w-4" /> Reset
        </Button>
      </div>
    </div>
  );
}