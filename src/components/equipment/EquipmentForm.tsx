"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpload } from "@/components/common/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EQUIPMENT_CATEGORIES, EQUIPMENT_CONDITIONS, RENTAL_TYPES } from "@/constants";
import { equipmentSchema, type EquipmentValues } from "@/lib/validations/equipment";
import type { Equipment } from "@/types";

interface Props {
  initial?: Equipment;
  submitLabel: string;
  onSubmit: (values: EquipmentValues) => Promise<void>;
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-red-600">{message}</p> : null;
}

export function EquipmentForm({ initial, submitLabel, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EquipmentValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: initial
      ? {
          name: initial.name,
          description: initial.description,
          category: initial.category,
          location: initial.location,
          price: initial.price,
          rentalType: initial.rentalType,
          quantity: initial.quantity,
          condition: initial.condition,
          brand: initial.brand,
          model: initial.model,
          image: initial.image,
          terms: initial.terms,
        }
      : { quantity: 1, rentalType: "Daily", condition: "Good", image: "" },
  });

  const selects = [
    { name: "category", label: "Category", options: EQUIPMENT_CATEGORIES },
    { name: "rentalType", label: "Rental type", options: RENTAL_TYPES },
    { name: "condition", label: "Condition", options: EQUIPMENT_CONDITIONS },
  ] as const;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm"
      noValidate
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="name">Equipment name</Label>
          <Input id="name" {...register("name")} />
          <FieldError message={errors.name?.message} />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={4} {...register("description")} />
          <FieldError message={errors.description?.message} />
        </div>

        {selects.map((s) => (
          <div key={s.name} className="space-y-1.5">
            <Label>{s.label}</Label>
            <Controller
              control={control}
              name={s.name}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full" aria-label={s.label}>
                    <SelectValue placeholder={`Select ${s.label.toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {s.options.map((o) => (
                      <SelectItem key={o} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors[s.name]?.message} />
          </div>
        ))}

        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...register("location")} />
          <FieldError message={errors.location?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="price">Rental price (BDT)</Label>
          <Input id="price" type="number" min={0} {...register("price", { valueAsNumber: true })} />
          <FieldError message={errors.price?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="quantity">Available quantity</Label>
          <Input id="quantity" type="number" min={1} {...register("quantity", { valueAsNumber: true })} />
          <FieldError message={errors.quantity?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brand">Brand</Label>
          <Input id="brand" {...register("brand")} />
          <FieldError message={errors.brand?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="model">Model</Label>
          <Input id="model" {...register("model")} />
          <FieldError message={errors.model?.message} />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label>Equipment image</Label>
          <Controller
            control={control}
            name="image"
            render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} />}
          />
          <FieldError message={errors.image?.message} />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="terms">Rental terms & conditions</Label>
          <Textarea id="terms" rows={4} {...register("terms")} />
          <FieldError message={errors.terms?.message} />
        </div>
      </div>

      {!initial && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          The status will automatically stay <strong>Pending</strong>. It becomes public once an admin approves it.
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="bg-brand-navy text-white hover:bg-brand-slate"
      >
        {isSubmitting ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}