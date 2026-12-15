"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, MessageCircle, PackageSearch, Phone, Search, X } from "lucide-react";
import { KATEGORI_PRODUK } from "@/lib/konstanta";
import { formatRupiah, linkWhatsApp, tampilWa62 } from "@/lib/format";
import { pesanOrder, pesanUmumKatalog } from "@/lib/pesanKatalog";
import type { Produk } from "@/lib/tipe";
import { ProductArtwork } from "@/components/ProductArtwork";

const URUTAN = {
  rekomendasi: "Rekomendasi",
  termurah: "Harga Termurah",
  termahal: "Harga Termahal",
  nama: "Nama A–Z",
} as const;
type Urutan = keyof typeof URUTAN;

const LABEL_STOK = {
  Tersedia: { teks: "Tersedia", kelas: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  Terbatas: { teks: "Stok Terbatas", kelas: "bg-amber-50 text-amber-700 ring-amber-600/20" },
  Habis: { teks: "Habis", kelas: "bg-slate-100 text-slate-500 ring-slate-400/20" },
} as const;

export function KatalogInteraktif({
  produk,
  waNumber,
  storeName,
  subtitle,
  kategoriTersembunyi,
}: {
  produk: Produk[];
  waNumber: string;
  storeName: string;
  subtitle: string;
  kategoriTersembunyi: string[];
}) {
  const [kategori, setKategori] = useState<string>("Semua");
  const [cari, setCari] = useState("");
  const [urutan, setUrutan] = useState<Urutan>("rekomendasi");

  const terlihat = useMemo(() => {
    const q = cari.trim().toLowerCase();
    const hasil = produk.filter(
      (p) =>
        (kategori === "Semua" || p.kategori === kategori) &&
        (!q || [p.nama, p.kuota, p.deskripsi, p.badge, p.kategori].some((v) => v.toLowerCase().includes(q))),
    );
    // "Rekomendasi" = urutan baris di Sheets (urutan asli array).
    if (urutan === "termurah") return hasil.toSorted((a, b) => a.harga - b.harga);
    if (urutan === "termahal") return hasil.toSorted((a, b) => b.harga - a.harga);
    if (urutan === "nama") return hasil.toSorted((a, b) => a.nama.localeCompare(b.nama, "id"));
    return hasil;
  }, [produk, kategori, cari, urutan]);

  const tab = [
    { id: "Semua", n: produk.length },
    ...KATEGORI_PRODUK.filter((k) => !kategoriTersembunyi.includes(k)).map((k) => ({
      id: k,
      n: produk.filter((p) => p.kategori === k).length,
    })),
  ];
  const urlUmum = linkWhatsApp(waNumber, pesanUmumKatalog(storeName));

  function tampilkanSemua() {
    setCari("");
    setKategori("Semua");
  }

  return (
    <>
      {/* 1. Header toko */}
      <section className="relative overflow-hidden rounded-3xl bg-gelap px-5 py-7 text-white sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-merah/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-widest text-white/60">Katalog Produk</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{storeName}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-white/75">{subtitle}</p>}
          {urlUmum && (
            <a
              href={urlUmum}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Phone className="size-4 text-wa" /> Order via WA: {tampilWa62(waNumber)}
            </a>
          )}

          <label className="relative mt-6 block max-w-2xl">
            <span className="sr-only">Cari produk</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari produk, mis. 10GB, voucher, by.U"
              className="h-13 w-full rounded-2xl border-0 bg-white pl-12 pr-4 text-base text-gelap shadow-lg placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-merah/40"
            />
          </label>
        </div>
      </section>

      {/* 2. Pill kategori */}
      <div
        role="tablist"
        aria-label="Kategori produk"
        className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {tab.map((t) => {
          const dipilih = kategori === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={dipilih}
              onClick={() => setKategori(t.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                dipilih
                  ? t.id === "by.U"
                    ? "bg-[#4DCFF6] text-[#063B52] shadow-sm shadow-[#4DCFF6]/40"
                    : "bg-merah text-white shadow-sm shadow-merah/30"
                  : t.id === "by.U"
                    ? "bg-white text-[#0B7FB0] ring-1 ring-[#4DCFF6]/60 hover:bg-[#4DCFF6]/10"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-gelap"
              }`}
            >
              {t.id}
              <span className={`text-xs ${dipilih ? (t.id === "by.U" ? "text-[#063B52]/60" : "text-white/70") : "text-slate-400"}`}>{t.n}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Baris status */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">{kategori === "Semua" ? "Semua Produk" : kategori}</h2>
          <p className="text-sm text-slate-500" aria-live="polite">
            {terlihat.length} produk{cari.trim() && ` untuk “${cari.trim()}”`}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <ArrowUpDown className="size-4 text-slate-400" />
          <span className="sr-only sm:not-sr-only sm:font-semibold sm:text-slate-600">Urutkan</span>
          <select
            value={urutan}
            onChange={(e) => setUrutan(e.target.value as Urutan)}
            className="h-10 rounded-xl border-0 bg-white pl-3 pr-8 text-sm font-semibold shadow-sm ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-merah"
          >
            {Object.entries(URUTAN).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 4. Grid / 5. Kosong */}
      {terlihat.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-slate-200/70">
          <PackageSearch className="size-12 text-slate-300" />
          <p className="mt-3 text-lg font-bold">
            {produk.length === 0 ? "Katalog masih kosong" : "Produk tidak ditemukan"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {produk.length === 0
              ? "Produk belum ditambahkan. Silakan kembali lagi nanti atau tanyakan lewat WhatsApp."
              : "Coba kata kunci lain, atau lihat semua produk yang tersedia."}
          </p>
          {produk.length > 0 && (
            <button
              type="button"
              onClick={tampilkanSemua}
              className="mt-5 flex h-11 items-center gap-2 rounded-xl bg-gelap px-5 text-sm font-bold text-white hover:bg-slate-800"
            >
              <X className="size-4" /> Tampilkan Semua
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {terlihat.map((p) => (
            <KartuProduk key={p.id} produk={p} waNumber={waNumber} storeName={storeName} />
          ))}
        </ul>
      )}

      {/* 6. Catatan */}
      <p className="mt-10 rounded-2xl bg-slate-100 px-5 py-4 text-center text-sm text-slate-600">
        Harga dan ketersediaan stok dapat berubah sewaktu-waktu. Konfirmasi ke admin lewat WhatsApp sebelum melakukan
        pembayaran.
      </p>
    </>
  );
}

/* ------------------------------ Kartu produk ------------------------------ */

function KartuProduk({ produk: p, waNumber, storeName }: { produk: Produk; waNumber: string; storeName: string }) {
  const habis = p.stok === "Habis";
  const url = linkWhatsApp(waNumber, pesanOrder(storeName, p));
  const hemat = p.hargaCoret && p.hargaCoret > p.harga ? Math.round(((p.hargaCoret - p.harga) / p.hargaCoret) * 100) : 0;
  const stok = LABEL_STOK[p.stok];

  return (
    <li className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`relative aspect-[16/10] ${habis ? "grayscale-[60%]" : ""}`}>
        <GambarProduk produk={p} />
        {p.badge && (
          <span className="absolute left-3 top-3 max-w-[60%] truncate rounded-full bg-merah px-2.5 py-1 text-xs font-bold text-white shadow">
            {p.badge}
          </span>
        )}
        {hemat > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-gelap shadow">
            Hemat {hemat}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p
            className={`truncate text-xs font-semibold uppercase tracking-wide ${p.kategori === "by.U" ? "text-[#1FA6DC]" : "text-slate-400"}`}
          >
            {p.kategori}
          </p>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${stok.kelas}`}>{stok.teks}</span>
        </div>
        <h3 className="mt-1.5 font-bold leading-snug">{p.nama}</h3>
        {p.deskripsi && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">{p.deskripsi}</p>}

        <div className="mt-auto pt-4">
          {p.hargaCoret && p.hargaCoret > p.harga && (
            <p className="text-sm text-slate-400 line-through">{formatRupiah(p.hargaCoret)}</p>
          )}
          <p className="font-display text-2xl font-extrabold text-merah">{formatRupiah(p.harga)}</p>

          {habis ? (
            <button
              type="button"
              disabled
              className="mt-3 flex h-11 w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-400"
            >
              Stok Sedang Habis
            </button>
          ) : url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-wa text-sm font-bold text-white transition hover:bg-wa-tua"
            >
              <MessageCircle className="size-4" /> Pesan via WhatsApp
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="mt-3 flex h-11 w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-400"
            >
              Pemesanan belum dibuka
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

/** Foto dari kolom Gambar; bila kosong atau gagal dimuat, pakai ilustrasi bawaan. */
function GambarProduk({ produk: p }: { produk: Produk }) {
  const [gagal, setGagal] = useState(false);
  if (!p.gambar || gagal) {
    return <ProductArtwork kategori={p.kategori} visual={p.visual} kuota={p.kuota} className="size-full" />;
  }
  return (
    // Link bebas dari Sheets (domain tak diketahui), jadi pakai <img> biasa, bukan next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.gambar}
      alt={p.nama}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setGagal(true)}
      className="size-full bg-slate-100 object-cover"
    />
  );
}
