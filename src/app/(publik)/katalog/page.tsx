import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { TriangleAlert } from "lucide-react";
import { KatalogInteraktif } from "@/components/publik/KatalogInteraktif";
import { getKatalogConfig } from "@/lib/data/pengaturan";
import { getKatalogProduk } from "@/lib/data/produk";

export const metadata: Metadata = {
  title: "Katalog Produk",
  description: "Daftar harga kartu perdana, voucher fisik, paket data, dan by.U. Pesan langsung lewat WhatsApp.",
};

export default function HalamanKatalog() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10">
      <Suspense fallback={<KerangkaKatalog />}>
        <IsiKatalog />
      </Suspense>
    </div>
  );
}

async function IsiKatalog() {
  await connection();
  const [config, { produk, gagal }] = await Promise.all([getKatalogConfig(), getKatalogProduk()]);

  if (gagal) {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-5 text-amber-800 ring-1 ring-amber-200">
        <TriangleAlert className="mt-0.5 size-5 shrink-0" />
        <p>Katalog sedang tidak bisa dimuat. Silakan muat ulang halaman beberapa saat lagi.</p>
      </div>
    );
  }
  // Produk dari kategori yang disembunyikan admin tidak dikirim ke browser sama sekali.
  const tersembunyi = new Set(config.kategoriTersembunyi);
  return (
    <KatalogInteraktif
      produk={produk.filter((p) => !tersembunyi.has(p.kategori))}
      kategoriTersembunyi={config.kategoriTersembunyi}
      waNumber={config.waNumber}
      storeName={config.storeName}
      subtitle={config.subtitle}
    />
  );
}

function KerangkaKatalog() {
  return (
    <div className="animate-pulse" aria-label="Memuat katalog">
      <div className="h-56 rounded-3xl bg-slate-200/70" />
      <div className="mt-6 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 w-28 rounded-full bg-slate-200/70" />
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-96 rounded-2xl bg-slate-200/70" />
        ))}
      </div>
    </div>
  );
}
