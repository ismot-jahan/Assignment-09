import { AuthGuard } from "@/components/common/AuthGuard";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
    </AuthGuard>
  );
}