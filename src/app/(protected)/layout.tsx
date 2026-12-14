import { AuthGuard } from "@/components/common/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard roles={["customer"]}>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
    </AuthGuard>
  );
}