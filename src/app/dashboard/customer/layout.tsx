import { AuthGuard } from "@/components/common/AuthGuard";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard roles={["customer"]}>{children}</AuthGuard>;
}