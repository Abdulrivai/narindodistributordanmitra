import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Package, Settings, Users } from "lucide-react";
import { pastikanAdmin } from "@/lib/server/auth";
import { listPendaftar } from "@/lib/data/pendaftar";
import { listProduk } from "@/lib/data/produk";
import { JudulHalaman, KotakGalat, pesanDari } from "@/components/admin/UiAdmin";
import { TombolMuatUlang } from "@/components/admin/TombolMuatUlang";

export default function HalamanDashboard() {
  return (
    <>
      <JudulHalaman judul="Dashboard" sub="Ringkasan pendaftar mitra dan katalog produk." />
      <Suspense fallback={<KerangkaKartu />}>
        <Ringkasan />
      </Suspense>

      <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-6">
        <h2 className="font-bold">Baru mengedit langsung di Google Sheets?</h2>
        <p className="mt-1 text-sm text-slate-500">
          Situs menyimpan data Sheets sementara (sekitar 1 menit). Tekan tombol ini supaya perubahan langsung tampil.
        </p>
        <div className="mt-4">
          <TombolMuatUlang />
        </div>
      </section>

      <Link
        href="/tes-sheets"
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-merah"
      >
        <Settings className="size-4" /> Cek koneksi Google Sheets
      </Link>
    </>
  );
}

async function Ringkasan() {
  await pastikanAdmin();
  let pendaftar, produk;
  try {
    [pendaftar, produk] = await Promise.all([listPendaftar(), listProduk()]);
  } catch (e) {
    return <KotakGalat pesan={pesanDari(e)} />;
  }
  const habis = produk.filter((p) => p.stok === "Habis").length;

  const kartu = [
    {
      href: "/admin/mitra",
      judul: "Mitra Outlet",
      nilai: pendaftar.length,
      satuan: "pendaftar",
      ket: "Lihat dan kelola data pendaftar mitra.",
      ikon: Users,
      warna: "bg-merah-lembut text-merah",
    },
    {
      href: "/admin/katalog",
      judul: "Katalog Produk",
      nilai: produk.length,
      satuan: "produk",
      ket: habis > 0 ? `${habis} produk stoknya habis.` : "Tambah, ubah, dan urutkan produk.",
      ikon: Package,
      warna: "bg-sky-50 text-sky-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {kartu.map(({ href, judul, nilai, satuan, ket, ikon: Ikon, warna }) => (
        <Link
          key={href}
          href={href}
          className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 transition hover:shadow-md hover:ring-slate-300 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <span className={`grid size-11 place-items-center rounded-xl ${warna}`}>
              <Ikon className="size-5" />
            </span>
            <ArrowRight className="size-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-merah" />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-500">{judul}</p>
          <p className="mt-0.5 font-display text-4xl font-extrabold">
            {nilai} <span className="text-base font-semibold text-slate-400">{satuan}</span>
          </p>
          <p className="mt-2 text-sm text-slate-500">{ket}</p>
        </Link>
      ))}
    </div>
  );
}

function KerangkaKartu() {
  return (
    <div className="grid animate-pulse gap-4 sm:grid-cols-2" aria-label="Memuat">
      <div className="h-48 rounded-2xl bg-slate-200/70" />
      <div className="h-48 rounded-2xl bg-slate-200/70" />
    </div>
  );
}
