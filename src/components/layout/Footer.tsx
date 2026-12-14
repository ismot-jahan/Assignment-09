import Link from "next/link";
import { Wrench } from "lucide-react";
import { PUBLIC_NAV } from "@/constants/nav";

// Module scope: new Date() inside render is an unstable value under
// cacheComponents prerendering. Static pages snapshot the year at build time.
const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-brand-navy text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 text-xl font-extrabold text-white">
            <Wrench className="h-6 w-6 text-brand-orange" /> RentGear
          </div>
          <p className="mt-3 max-w-xs text-sm">
            Professional equipment, rented from trusted owners. Simple, secure and fast.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {PUBLIC_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-brand-orange">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Contact</h4>
          <p className="text-sm">Khulna, Bangladesh</p>
          <p className="text-sm">support@rentgear.com</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © {year} RentGear. All rights reserved.
      </div>
    </footer>
  );
}