import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";
import { NavAdmin } from "@/components/admin/NavAdmin";
import { keluar } from "../actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin digiPOS" },
  robots: { index: false, follow: false },
};

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6 md:h-16 md:flex-nowrap md:py-0">
          <Link href="/admin" className="shrink-0">
            <Logo />
          </Link>
          <div className="ml-auto flex items-center gap-1 md:order-last">
            <Link
              href="/katalog"
              target="_blank"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-gelap"
            >
              <ExternalLink className="size-4" />
              <span>Lihat Situs</span>
            </Link>
            <form action={keluar}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-merah"
              >
                <LogOut className="size-4" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
          <div className="w-full min-w-0 md:w-auto md:flex-1">
            <NavAdmin />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
