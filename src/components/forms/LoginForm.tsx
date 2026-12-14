"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";

function LoginFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/dashboard";
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    const { error } = await authClient.signIn.email(values);
    if (error) {
      toast.error(error.message ?? "Login failed");
      return;
    }
    toast.success("Welcome back!");
    // router.replace(redirect);
    window.location.replace(redirect)
  //   router.refresh();
  }

  async function googleLogin() {
    setGoogleLoading(true);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-brand-navy">Login</h1>
      <p className="mt-1 text-sm text-brand-slate">Log in to your account</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email")} />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
          {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-brand-navy text-white hover:bg-brand-slate"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
      </div>

      <Button variant="outline" className="w-full" onClick={googleLogin} disabled={googleLoading}>
        {googleLoading ? "Redirecting..." : "Continue with Google"}
      </Button>

      <p className="mt-6 text-center text-sm text-brand-slate">
        Don&apos;t have an account?{" "}
        <Link href="/auth/register" className="font-semibold text-brand-orange">Register</Link>
      </p>
    </>
  );
}

export function LoginForm() {
  // We need Suspense around useSearchParams (avoids a build error)
  return (
    <Suspense>
      <LoginFormInner />
    </Suspense>
  );
}