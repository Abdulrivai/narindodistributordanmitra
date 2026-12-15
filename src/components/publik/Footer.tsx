import { Suspense } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowUpRight, Lock, MapPin, MessageCircle, ShoppingBag, Store, UserRound } from "lucide-react";
import { Logo } from "@/components/Logo";
import { getKatalogConfig, getMitraConfig } from "@/lib/data/pengaturan";
import { linkWhatsApp, tampilWa62 } from "@/lib/format";
import { pesanKonsultasi } from "@/lib/pesanMitra";
import { pesanUmumKatalog } from "@/lib/pesanKatalog";

const MENU = [
  { href: "/katalog", label: "Katalog Produk" },
  { href: "/mitra", label: "Daftar Mitra Outlet" },
  { href: "/mitra#daftar", label: "Formulir Pendaftaran" },
];

const PRODUK = ["Kartu Perdana", "Voucher Fisik", "Paket Data", "by.U"];

export function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-gelap text-slate-400">
      {/* Garis aksen & pendaran latar */}
      <div className="h-1 bg-gradient-to-r from-merah via-rose-500 to-amber-400" />
      <div className="pointer-events-none absolute -left-32 top-10 size-96 rounded-full bg-merah/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-violet-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Kartu ajakan kontak */}
        <Suspense fallback={<div className="mt-10 h-40 rounded-3xl bg-white/5 sm:h-28" />}>
          <KartuKontak />
        </Suspense>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <Logo terang />
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              Portal untuk calon mitra outlet dan pelanggan produk Telkomsel. Daftar jadi mitra atau pesan produk langsung lewat
              WhatsApp.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {PRODUK.map((p) => (
                <li key={p} className="rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-white/10">
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {/* Menu */}
          <nav aria-label="Menu footer">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-white">Menu</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {MENU.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="group inline-flex items-center gap-1 transition hover:text-white">
                    {m.label}
                    <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Kontak */}
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-white">Kontak</p>
            <Suspense fallback={<div className="mt-4 h-32 rounded-2xl bg-white/5" />}>
              <DaftarKontak />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Baris bawah */}
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pb-24 pt-6 text-xs sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            © <Suspense fallback={null}><Tahun /></Suspense> Narindo Solusi Telekomunikasi · Portal digiPOS
          </p>
          <div className="flex items-center gap-3">
            <p className="text-slate-500">Telkomsel, simPATI, dan by.U adalah merek milik PT Telekomunikasi Selular.</p>
            <Link
              href="/admin"
              prefetch={false}
              aria-label="Admin"
              title="Admin"
              className="shrink-0 rounded p-1.5 text-white/15 transition hover:text-white/50"
            >
              <Lock className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------- Bagian yang membaca Pengaturan ------------------------- */

async function KartuKontak() {
  const [mitra, katalog] = await Promise.all([getMitraConfig(), getKatalogConfig()]);
  const urlMitra = linkWhatsApp(mitra.waNumber, pesanKonsultasi(mitra.adminName, mitra.clusterName));
  const urlKatalog = linkWhatsApp(katalog.waNumber, pesanUmumKatalog(katalog.storeName));
  if (!urlMitra && !urlKatalog) return null;

  return (
    <div className="mt-10 flex flex-col gap-5 rounded-3xl bg-gradient-to-br from-merah to-merah-tua p-6 shadow-2xl shadow-merah/20 sm:p-8 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="font-display text-xl font-extrabold text-white sm:text-2xl">Ada pertanyaan?</p>
        <p className="mt-1 text-sm text-white/80">Admin kami siap membantu lewat WhatsApp, untuk pendaftaran mitra maupun order produk.</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
        {urlMitra && (
          <a
            href={urlMitra}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-merah transition hover:bg-merah-lembut"
          >
            <Store className="size-4" /> Tanya Pendaftaran Mitra
          </a>
        )}
        {urlKatalog && (
          <a
            href={urlKatalog}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white/10 px-5 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/20"
          >
            <ShoppingBag className="size-4" /> Order Produk
          </a>
        )}
      </div>
    </div>
  );
}

async function DaftarKontak() {
  const [mitra, katalog] = await Promise.all([getMitraConfig(), getKatalogConfig()]);
  const baris = [
    {
      ikon: UserRound,
      label: "Pendaftaran mitra",
      nilai: mitra.adminName,
      wa: mitra.waNumber,
      url: linkWhatsApp(mitra.waNumber, pesanKonsultasi(mitra.adminName, mitra.clusterName)),
    },
    {
      ikon: ShoppingBag,
      label: "Order produk",
      nilai: katalog.storeName,
      wa: katalog.waNumber,
      url: linkWhatsApp(katalog.waNumber, pesanUmumKatalog(katalog.storeName)),
    },
  ];

  return (
    <ul className="mt-4 space-y-4 text-sm">
      {baris.map(({ ikon: Ikon, label, nilai, wa, url }) => (
        <li key={label} className="flex gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5 text-merah ring-1 ring-white/10">
            <Ikon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="truncate font-semibold text-slate-200">{nilai}</p>
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-wa hover:underline">
                <MessageCircle className="size-3.5" /> {tampilWa62(wa)}
              </a>
            )}
          </div>
        </li>
      ))}
      {mitra.clusterName && (
        <li className="flex gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5 text-merah ring-1 ring-white/10">
            <MapPin className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Wilayah layanan</p>
            <p className="font-semibold text-slate-200">{mitra.clusterName}</p>
          </div>
        </li>
      )}
    </ul>
  );
}

/** Tahun berjalan untuk ©. Di-cache lama supaya halaman tetap bisa di-prerender. */
async function Tahun() {
  "use cache";
  cacheLife("max");
  return <>{new Date().getFullYear()}</>;
}
