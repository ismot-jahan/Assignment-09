"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ImageUpload } from "@/components/common/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { profileSchema, type ProfileValues } from "@/lib/validations/profile";
import { userService } from "@/services/user.service";
import { getErrorMessage } from "@/utils/error";

export function ProfileForm() {
  const { user, refetch } = useAuth();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? "",
      image: user?.image ?? "",
      phone: user?.phone ?? "",
      address: user?.address ?? "",
    },
  });

  async function onSubmit(values: ProfileValues) {
    try {
      await userService.updateMe(values);
      await refetch(); // so the navbar/sidebar shows the new name and photo
      toast.success("Profile updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Update failed"));
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-xl space-y-5 rounded-2xl border bg-white p-6 shadow-sm"
      noValidate
    >
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={user?.email ?? ""} disabled readOnly />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register("name")} />
        {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label>Profile image</Label>
        <Controller
          control={control}
          name="image"
          render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} />}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">Phone number</Label>
        <Input id="phone" type="tel" placeholder="01XXXXXXXXX" {...register("phone")} />
        {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">Address</Label>
        <Textarea id="address" rows={3} {...register("address")} />
      </div>

      <Button type="submit" disabled={isSubmitting} className="bg-brand-navy text-white hover:bg-brand-slate">
        {isSubmitting ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}