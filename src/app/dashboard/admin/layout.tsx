import { AuthGuard } from "@/components/common/AuthGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard roles={["admin"]}>{children}</AuthGuard>;
}