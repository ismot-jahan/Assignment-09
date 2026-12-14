"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

// The app is light-only, so pin the toast theme instead of following the OS.
const Toaster = ({ ...props }: ToasterProps) => {
  return <Sonner theme="light" position="top-right" richColors {...props} />;
};

export { Toaster };
