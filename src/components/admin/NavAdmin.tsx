"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Users } from "lucide-react";

const MENU = [
  { href: "/admin", label: "Dashboard", ikon: LayoutDashboard },
  { href: "/admin/mitra", label: "Mitra", ikon: Users },
  { href: "/admin/katalog", label: "Katalog", ikon: Package },
];

export function NavAdmin() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu admin" className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
      {MENU.map(({ href, label, ikon: Ikon }) => {
        const aktif = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={aktif ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
              aktif ? "bg-merah-lembut text-merah" : "text-slate-600 hover:bg-slate-100 hover:text-gelap"
            }`}
          >
            <Ikon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
