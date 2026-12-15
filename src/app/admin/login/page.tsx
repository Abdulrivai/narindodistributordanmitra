import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { FormMasuk } from "@/components/admin/FormMasuk";

export const metadata: Metadata = {
  title: "Masuk Admin",
  robots: { index: false, follow: false },
};

export default function HalamanMasuk() {
  return (
    <main className="grid flex-1 place-items-center bg-gradient-to-b from-merah-lembut to-slate-50 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-6 rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/60 ring-1 ring-slate-200/70 sm:p-8">
          <h1 className="text-xl font-extrabold">Masuk Panel Admin</h1>
          <p className="mt-1 text-sm text-slate-500">Masukkan sandi admin untuk melanjutkan.</p>
          <FormMasuk />
        </div>
        <Link href="/katalog" className="mt-6 block text-center text-sm font-semibold text-slate-500 hover:text-merah">
          ← Kembali ke situs
        </Link>
      </div>
    </main>
  );
}
