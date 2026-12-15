"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/katalog", label: "Katalog" },
  { href: "/mitra", label: "Daftar Mitra" },
];

export function Header() {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);
  const aktif = (href: string) => pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/katalog" className="flex items-center gap-2.5" onClick={() => setBuka(false)}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                aktif(n.href) ? "bg-merah-lembut text-merah" : "text-slate-600 hover:bg-slate-100 hover:text-gelap"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setBuka((b) => !b)}
          className="grid size-11 place-items-center rounded-xl text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
          aria-expanded={buka}
        >
          {buka ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {buka && (
        <nav className="border-t border-slate-100 bg-white px-4 pb-4 pt-2 md:hidden" aria-label="Navigasi utama">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setBuka(false)}
              className={`block rounded-xl px-4 py-3 text-base font-semibold ${
                aktif(n.href) ? "bg-merah-lembut text-merah" : "text-slate-700 active:bg-slate-100"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
