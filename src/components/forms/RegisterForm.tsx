"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { registerSchema, type RegisterValues } from "@/lib/validations/auth";

export function RegisterForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterValues) {
    // We don't send a role. The server sets "customer" by default.
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      image: values.image || undefined,
    });
    if (error) {
      toast.error(error.message ?? "Registration failed");
      return;
    }
    toast.success("Account created!");
    router.replace("/dashboard");
    router.refresh();
  }

  const fields = [
    { name: "name", label: "Name", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "image", label: "Profile Image URL (optional)", type: "url" },
    { name: "password", label: "Password", type: "password" },
  ] as const;

  return (
    <>
      <h1 className="text-2xl font-bold text-brand-navy">Create account</h1>
      <p className="mt-1 text-sm text-brand-slate">Get started in just a moment</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {fields.map((f) => (
          <div key={f.name} className="space-y-1.5">
            <Label htmlFor={f.name}>{f.label}</Label>
            <Input id={f.name} type={f.type} {...register(f.name)} />
            {errors[f.name] && (
              <p className="text-xs text-red-600">{errors[f.name]?.message}</p>
            )}
          </div>
        ))}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-brand-navy text-white hover:bg-brand-slate"
        >
          {isSubmitting ? "Creating..." : "Register"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-brand-slate">
        Already have an account?{" "}
        <Link href="/auth/login" className="font-semibold text-brand-orange">Login</Link>
      </p>
    </>
  );
}