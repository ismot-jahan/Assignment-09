import { AuthGuard } from "@/components/common/AuthGuard";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard roles={["owner"]}>{children}</AuthGuard>;
}

