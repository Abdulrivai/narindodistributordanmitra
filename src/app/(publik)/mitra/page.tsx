import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BadgePercent,
  Boxes,
  ChevronDown,
  ClipboardList,
  Headset,
  MapPin,
  MessageCircle,
  Phone,
  Rocket,
  ShieldCheck,
  Store,
  UserRound,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { getMitraConfig } from "@/lib/data/pengaturan";
import { linkWhatsApp, tampilWa62 } from "@/lib/format";
import { pesanKonsultasi } from "@/lib/pesanMitra";
import { FormMitra } from "@/components/publik/FormMitra";
import { ChecklistSyarat } from "@/components/publik/mitra/ChecklistSyarat";

export const metadata: Metadata = {
  title: "Daftar Mitra Outlet digiPOS",
  description:
    "Jadi Mitra Outlet digiPOS: jual pulsa, paket data, dan kartu perdana Telkomsel dari konter Anda. Daftar gratis lewat formulir singkat.",
};

const KEUNTUNGAN = [
  { ikon: BadgePercent, judul: "Komisi tiap transaksi", isi: "Dapatkan keuntungan dari setiap penjualan pulsa, paket data, dan produk Telkomsel." },
  { ikon: Zap, judul: "Transaksi cepat", isi: "Isi ulang pelanggan langsung dari aplikasi digiPOS, masuk dalam hitungan detik." },
  { ikon: Boxes, judul: "Stok produk lengkap", isi: "Pulsa, paket data, kartu perdana SimPATI & by.U, voucher fisik, hingga modem Orbit." },
  { ikon: Users, judul: "Didampingi tim lapangan", isi: "Tim sales di wilayah Anda membantu aktivasi, stok, dan promosi outlet." },
  { ikon: ShieldCheck, judul: "Produk resmi Telkomsel", isi: "Semua produk resmi, jadi pelanggan lebih percaya belanja di outlet Anda." },
  { ikon: Headset, judul: "Admin siap membantu", isi: "Ada kendala transaksi atau saldo? Tanyakan langsung ke admin lewat WhatsApp." },
];

const ALUR = [
  { ikon: ClipboardList, judul: "Isi formulir", isi: "Lengkapi data outlet di bawah, lalu kirim pesannya lewat WhatsApp." },
  { ikon: ShieldCheck, judul: "Verifikasi", isi: "Admin memeriksa data, foto KTP, dan foto konter Anda." },
  { ikon: Rocket, judul: "Aktivasi ID", isi: "ID digiPOS Anda diaktifkan dan Anda dipandu memakai aplikasinya." },
  { ikon: Wallet, judul: "Isi saldo & jualan", isi: "Isi saldo digiPOS, lalu mulai layani pelanggan di outlet Anda." },
];

// Jawaban FAQ: sesuaikan dengan kebijakan di wilayah/cluster Anda.
const FAQ = [
  {
    t: "Apakah ada biaya pendaftaran?",
    j: "Tidak. Pendaftaran Mitra Outlet digiPOS gratis. Anda cukup menyiapkan dokumen dan mengisi formulir di halaman ini.",
  },
  {
    t: "Berapa minimal deposit saldo?",
    j: "Nominal isi saldo pertama dan minimal top-up mengikuti ketentuan yang berlaku di wilayah Anda. Admin akan menjelaskannya saat proses aktivasi, atau tanyakan langsung lewat tombol konsultasi WhatsApp.",
  },
  {
    t: "Berapa lama proses verifikasi?",
    j: "Verifikasi dimulai setelah data dan foto (KTP, selfie dengan KTP, foto depan konter) lengkap diterima admin. Admin akan mengabari Anda lewat WhatsApp begitu ID digiPOS siap diaktifkan.",
  },
  {
    t: "Bagaimana cara top-up saldo digiPOS?",
    j: "Setelah ID aktif, saldo bisa diisi melalui menu top-up di aplikasi digiPOS atau lewat tim sales/admin di wilayah Anda. Cara lengkapnya akan dipandu saat aktivasi.",
  },
];

export default function HalamanMitra() {
  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-merah-lembut to-slate-50">
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-merah/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-merah shadow-sm ring-1 ring-merah/10">
              <Store className="size-3.5" /> Gratis pendaftaran
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Jadikan konter Anda <span className="text-merah">Mitra Outlet digiPOS</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Jual pulsa, paket data, dan kartu perdana Telkomsel langsung dari outlet Anda. Daftar cukup beberapa menit,
              sisanya dibantu admin.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#daftar"
                className="flex h-13 items-center justify-center gap-2 rounded-xl bg-merah px-6 text-base font-bold text-white shadow-sm shadow-merah/30 transition hover:bg-merah-tua"
              >
                <ClipboardList className="size-5" /> Daftar Sekarang
              </a>
              <Suspense fallback={<TombolKonsultasiKerangka />}>
                <TombolKonsultasi />
              </Suspense>
            </div>
          </div>

          <Suspense fallback={<div className="h-52 animate-pulse rounded-2xl bg-white/70" />}>
            <KartuKontak />
          </Suspense>
        </div>
      </section>

      {/* 2. Keuntungan */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <JudulBagian label="Keuntungan" judul="Kenapa jadi Mitra Outlet digiPOS?" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KEUNTUNGAN.map(({ ikon: Ikon, judul, isi }) => (
            <div key={judul} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
              <span className="grid size-11 place-items-center rounded-xl bg-merah-lembut text-merah">
                <Ikon className="size-5" />
              </span>
              <h3 className="mt-4 font-bold">{judul}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{isi}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Syarat + 4. Alur */}
      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <JudulBagian label="Syarat" judul="Siapkan dokumen ini" sub="Centang satu per satu supaya pendaftaran lancar." />
            <div className="mt-6">
              <ChecklistSyarat />
            </div>
          </div>
          <div>
            <JudulBagian label="Alur" judul="4 langkah sampai jualan" />
            <ol className="relative mt-6 space-y-5 before:absolute before:bottom-6 before:left-6 before:top-6 before:w-0.5 before:bg-merah/15">
              {ALUR.map(({ ikon: Ikon, judul, isi }, i) => (
                <li key={judul} className="relative flex gap-4">
                  <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-2xl bg-merah text-white shadow-sm shadow-merah/30">
                    <Ikon className="size-5" />
                  </span>
                  <div className="pt-1">
                    <p className="text-xs font-bold uppercase tracking-wide text-merah">Langkah {i + 1}</p>
                    <h3 className="font-bold">{judul}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{isi}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 5. Formulir */}
      <section id="daftar" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <JudulBagian
          label="Pendaftaran"
          judul="Formulir Mitra Outlet"
          sub="Isi data di bawah. Saat dikirim, WhatsApp admin terbuka dengan pesan yang sudah tersusun."
        />
        <div className="mt-8">
          <Suspense fallback={<div className="h-[40rem] animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/70" />}>
            <FormDenganPengaturan />
          </Suspense>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="mx-auto max-w-3xl px-4 pb-6 pt-4 sm:px-6">
        <JudulBagian label="FAQ" judul="Pertanyaan yang sering ditanyakan" tengah />
        <div className="mt-8 space-y-3">
          {FAQ.map(({ t, j }) => (
            <details
              key={t}
              name="faq-mitra"
              className="group rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70 open:ring-merah/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                {t}
                <ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180 group-open:text-merah" />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{j}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

/* --------------------------- Bagian bergantung data --------------------------- */

async function TombolKonsultasi() {
  const c = await getMitraConfig();
  const url = linkWhatsApp(c.waNumber, pesanKonsultasi(c.adminName, c.clusterName));
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-13 items-center justify-center gap-2 rounded-xl bg-white px-6 text-base font-bold text-wa-tua shadow-sm ring-1 ring-wa/40 transition hover:bg-wa/5"
    >
      <MessageCircle className="size-5" /> Konsultasi via WhatsApp
    </a>
  );
}

function TombolKonsultasiKerangka() {
  return <div className="h-13 w-64 animate-pulse rounded-xl bg-white/80 ring-1 ring-slate-200" />;
}

async function KartuKontak() {
  const c = await getMitraConfig();
  const baris = [
    { ikon: UserRound, label: "Admin pendaftaran", nilai: c.adminName },
    { ikon: Phone, label: "WhatsApp", nilai: c.waNumber ? tampilWa62(c.waNumber) : "Belum diatur" },
    { ikon: MapPin, label: "Wilayah / cluster", nilai: c.clusterName || "-" },
  ];
  return (
    <div className="rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/60 ring-1 ring-slate-200/70 sm:p-6">
      <p className="text-sm font-semibold text-slate-500">Kontak pendaftaran</p>
      <ul className="mt-4 space-y-4">
        {baris.map(({ ikon: Ikon, label, nilai }) => (
          <li key={label} className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-merah-lembut text-merah">
              <Ikon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="truncate font-bold">{nilai}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function FormDenganPengaturan() {
  const c = await getMitraConfig();
  return <FormMitra waNumber={c.waNumber} adminName={c.adminName} />;
}

/* --------------------------------- UI kecil --------------------------------- */

function JudulBagian({ label, judul, sub, tengah = false }: { label: string; judul: string; sub?: string; tengah?: boolean }) {
  return (
    <div className={tengah ? "text-center" : undefined}>
      <p className="text-sm font-bold uppercase tracking-wide text-merah">{label}</p>
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{judul}</h2>
      {sub && <p className="mt-2 max-w-2xl text-slate-600">{sub}</p>}
    </div>
  );
}
