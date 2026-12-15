"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImageOff, LoaderCircle, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";
import { KATEGORI_PRODUK, STOK, VISUAL, VISUAL_PER_KATEGORI, visualUntuk, type KategoriProduk } from "@/lib/konstanta";
import { formatRupiah, linkHttps } from "@/lib/format";
import type { Produk } from "@/lib/tipe";
import { ProductArtwork } from "@/components/ProductArtwork";
import { Field, kelasInput } from "@/components/ui/Field";
import { DialogKonfirmasi } from "./DialogKonfirmasi";

type Info = { ok: boolean; pesan: string } | null;

const WARNA_STOK = {
  Tersedia: "bg-emerald-50 text-emerald-700",
  Terbatas: "bg-amber-50 text-amber-700",
  Habis: "bg-slate-100 text-slate-500",
} as const;

/** Panggil API admin produk. 401 → arahkan ke halaman login lewat `keLogin`. */
async function panggil(
  url: string,
  init: RequestInit,
  keLogin: () => void,
): Promise<{ ok: boolean; pesan?: string; galat?: Record<string, string> }> {
  try {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
    if (res.status === 401) {
      keLogin();
      return { ok: false, pesan: "Sesi berakhir. Silakan masuk lagi." };
    }
    return await res.json();
  } catch {
    return { ok: false, pesan: "Koneksi bermasalah. Coba lagi." };
  }
}

const urlProduk = (id: string) => `/api/admin/produk/${encodeURIComponent(id)}`;

export function KelolaProduk({ produk, kategoriTersembunyi }: { produk: Produk[]; kategoriTersembunyi: string[] }) {
  const router = useRouter();
  const [menyegarkan, segarkan] = useTransition();
  const [info, setInfo] = useState<Info>(null);
  const [filter, setFilter] = useState("Semua");
  const [cari, setCari] = useState("");
  const [modal, setModal] = useState<{ produk: Produk | null } | null>(null);
  const [hapus, setHapus] = useState<Produk | null>(null);
  const [sibuk, setSibuk] = useState<string | null>(null); // id produk yang sedang diproses

  const q = cari.trim().toLowerCase();
  const terlihat = produk.filter(
    (p) =>
      (filter === "Semua" || p.kategori === filter) &&
      (!q || [p.nama, p.kuota, p.badge, p.id].some((v) => v.toLowerCase().includes(q))),
  );

  const muatUlang = () => segarkan(() => router.refresh());
  const keLogin = () => router.push("/admin/login");

  async function geser(p: Produk, arah: "up" | "down") {
    setSibuk(p.id);
    const h = await panggil(urlProduk(p.id), { method: "PATCH", body: JSON.stringify({ arah }) }, keLogin);
    if (!h.ok) setInfo({ ok: false, pesan: h.pesan ?? "Gagal memindah urutan." });
    muatUlang();
    setSibuk(null);
  }

  async function aturTampil(p: Produk) {
    setSibuk(p.id);
    const h = await panggil(urlProduk(p.id), { method: "PATCH", body: JSON.stringify({ tampil: !p.tampil }) }, keLogin);
    setInfo({ ok: h.ok, pesan: h.pesan ?? (h.ok ? "Tersimpan." : "Gagal mengubah tampilan produk.") });
    setSibuk(null);
    muatUlang();
  }

  async function konfirmasiHapus() {
    if (!hapus) return;
    setSibuk(hapus.id);
    const h = await panggil(urlProduk(hapus.id), { method: "DELETE" }, keLogin);
    setInfo({ ok: h.ok, pesan: h.pesan ?? (h.ok ? "Produk dihapus." : "Gagal menghapus.") });
    setHapus(null);
    setSibuk(null);
    muatUlang();
  }

  return (
    <section>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-bold">Daftar produk</h2>
          <p className="text-sm text-slate-500">
            {produk.length} produk · urutan di sini = urutan baris di tab Produk = urutan &ldquo;Rekomendasi&rdquo; di katalog
            {menyegarkan && <LoaderCircle className="ml-2 inline size-3.5 animate-spin" />}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ produk: null })}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-merah px-4 text-sm font-bold text-white shadow-sm hover:bg-merah-tua"
        >
          <Plus className="size-4" /> Tambah Produk
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative sm:w-64">
          <span className="sr-only">Cari produk</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama, kuota, ID…"
            className={`${kelasInput} py-2.5 pl-10 text-sm`}
          />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {["Semua", ...KATEGORI_PRODUK].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold ${
                filter === k ? "bg-gelap text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {info && (
        <p
          role="status"
          className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${info.ok ? "bg-emerald-50 text-emerald-700" : "bg-merah-lembut text-merah"}`}
        >
          {info.pesan}
        </p>
      )}

      {terlihat.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-400">
          {produk.length === 0 ? "Belum ada produk. Tekan “Tambah Produk”." : "Tidak ada produk yang cocok."}
        </p>
      ) : (
        <ul className="mt-5 space-y-2">
          {terlihat.map((p) => {
            const i = produk.indexOf(p);
            const prosesIni = sibuk === p.id;
            const kunciGeser = sibuk !== null || menyegarkan;
            const kategoriSembunyi = kategoriTersembunyi.includes(p.kategori);
            const tersembunyi = !p.tampil || kategoriSembunyi;
            return (
              <li
                key={p.id}
                className={`flex items-center gap-3 rounded-2xl p-3 shadow-sm ring-1 sm:p-4 ${
                  tersembunyi ? "bg-slate-50 ring-slate-200" : "bg-white ring-slate-200/70"
                }`}
              >
                <div className="flex flex-col items-center">
                  <TombolIkon label="Naikkan urutan" onClick={() => geser(p, "up")} nonaktif={i === 0 || kunciGeser}>
                    <ArrowUp className="size-4" />
                  </TombolIkon>
                  <span className="text-[11px] font-semibold text-slate-400">{prosesIni ? "…" : i + 1}</span>
                  <TombolIkon label="Turunkan urutan" onClick={() => geser(p, "down")} nonaktif={i === produk.length - 1 || kunciGeser}>
                    <ArrowDown className="size-4" />
                  </TombolIkon>
                </div>

                <div className={tersembunyi ? "opacity-40 grayscale" : ""}>
                  <Thumbnail produk={p} />
                </div>

                <div className={`min-w-0 flex-1 ${tersembunyi ? "text-slate-500" : ""}`}>
                  <p className="truncate font-semibold">
                    {p.nama}
                    {p.badge && (
                      <span className="ml-2 rounded-full bg-merah px-2 py-0.5 align-middle text-[10px] font-bold text-white">{p.badge}</span>
                    )}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {p.kategori}
                    {p.kuota && ` · ${p.kuota}`} · <span className="font-mono">{p.id}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-bold text-merah">{formatRupiah(p.harga)}</span>
                    {p.hargaCoret && <span className="text-slate-400 line-through">{formatRupiah(p.hargaCoret)}</span>}
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${WARNA_STOK[p.stok]}`}>{p.stok}</span>
                    {tersembunyi && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        <EyeOff className="size-3" />
                        {p.tampil ? "Kategori disembunyikan" : "Disembunyikan"}
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <TombolIkon
                    label={p.tampil ? "Sembunyikan dari katalog" : "Tampilkan di katalog"}
                    onClick={() => aturTampil(p)}
                    nonaktif={prosesIni}
                  >
                    {p.tampil ? <Eye className="size-4" /> : <EyeOff className="size-4 text-merah" />}
                  </TombolIkon>
                  <TombolIkon label="Edit produk" onClick={() => setModal({ produk: p })} nonaktif={prosesIni}>
                    <Pencil className="size-4" />
                  </TombolIkon>
                  <TombolIkon label="Hapus produk" onClick={() => setHapus(p)} nonaktif={prosesIni} bahaya>
                    <Trash2 className="size-4" />
                  </TombolIkon>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {modal && (
        <ModalProduk
          key={modal.produk?.id ?? "baru"}
          produk={modal.produk}
          onTutup={() => setModal(null)}
          onTersimpan={(pesan) => {
            setModal(null);
            setInfo({ ok: true, pesan });
            muatUlang();
          }}
        />
      )}

      <DialogKonfirmasi
        buka={hapus !== null}
        judul="Hapus produk ini?"
        isi={
          hapus && (
            <>
              <strong className="text-gelap">{hapus.nama}</strong> akan dihapus dari tab Produk dan tidak tampil lagi di katalog.
            </>
          )
        }
        labelKonfirmasi="Hapus"
        menunggu={hapus !== null && sibuk === hapus.id}
        onKonfirmasi={konfirmasiHapus}
        onTutup={() => setHapus(null)}
      />
    </section>
  );
}

function Thumbnail({ produk: p }: { produk: Produk }) {
  const [gagal, setGagal] = useState(false);
  return (
    <div className="size-14 shrink-0 overflow-hidden rounded-xl">
      {p.gambar && !gagal ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.gambar} alt="" onError={() => setGagal(true)} referrerPolicy="no-referrer" className="size-full object-cover" />
      ) : (
        <ProductArtwork kategori={p.kategori} visual={p.visual} kuota="" kecil className="size-full" />
      )}
    </div>
  );
}

function TombolIkon({
  label,
  onClick,
  bahaya = false,
  nonaktif = false,
  children,
}: {
  label: string;
  onClick: () => void;
  bahaya?: boolean;
  nonaktif?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={nonaktif}
      title={label}
      aria-label={label}
      className={`grid size-8 place-items-center rounded-lg text-slate-500 transition disabled:opacity-25 sm:size-9 ${
        bahaya ? "hover:bg-merah-lembut hover:text-merah" : "hover:bg-slate-100 hover:text-gelap"
      }`}
    >
      {children}
    </button>
  );
}

/* ------------------------------ Modal produk ------------------------------ */

type Isian = {
  kategori: string;
  badge: string;
  nama: string;
  kuota: string;
  harga: string;
  hargaCoret: string;
  stok: string;
  deskripsi: string;
  visual: string;
  gambar: string;
};

function isianAwal(p: Produk | null): Isian {
  const kategori = p?.kategori || KATEGORI_PRODUK[0];
  return {
    kategori,
    badge: p?.badge ?? "",
    nama: p?.nama ?? "",
    kuota: p?.kuota ?? "",
    harga: p ? String(p.harga) : "",
    hargaCoret: p?.hargaCoret ? String(p.hargaCoret) : "",
    stok: p?.stok ?? "Tersedia",
    deskripsi: p?.deskripsi ?? "",
    visual: visualUntuk(kategori, p?.visual ?? ""),
    gambar: p?.gambar ?? "",
  };
}

function ModalProduk({
  produk,
  onTutup,
  onTersimpan,
}: {
  produk: Produk | null;
  onTutup: () => void;
  onTersimpan: (pesan: string) => void;
}) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const [isian, setIsian] = useState<Isian>(() => isianAwal(produk));
  // Visual mengikuti kategori sampai admin memilihnya sendiri.
  const [visualManual, setVisualManual] = useState(Boolean(produk?.visual));
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [pesan, setPesan] = useState<string | null>(null);
  const [menunggu, setMenunggu] = useState(false);
  const [gambarGagal, setGambarGagal] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const ubah = (k: keyof Isian, v: string) => {
    setIsian((s) => {
      const baru = { ...s, [k]: v };
      if (k === "kategori" && !visualManual) {
        baru.visual = VISUAL_PER_KATEGORI[v as KategoriProduk] ?? s.visual;
      }
      return baru;
    });
    if (k === "gambar") setGambarGagal(false);
    if (galat[k]) setGalat((g) => Object.fromEntries(Object.entries(g).filter(([x]) => x !== k)));
  };

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    // Cek cepat di browser; server tetap memvalidasi ulang semuanya.
    const g: Record<string, string> = {};
    if (!isian.nama.trim()) g.nama = "Nama produk wajib diisi.";
    if (!(Number(isian.harga) > 0)) g.harga = "Harga wajib diisi dan harus lebih dari 0.";
    if (isian.gambar.trim() && !linkHttps(isian.gambar.trim())) g.gambar = "Gambar harus kosong atau link yang diawali https://";
    if (Object.keys(g).length) {
      setGalat(g);
      return;
    }

    setMenunggu(true);
    setPesan(null);
    const h = await panggil(produk ? urlProduk(produk.id) : "/api/admin/produk", {
      method: produk ? "PUT" : "POST",
      body: JSON.stringify(isian),
    }, () => router.push("/admin/login"));
    setMenunggu(false);
    if (h.ok) {
      ref.current?.close();
      onTersimpan(h.pesan ?? "Tersimpan.");
    } else {
      setGalat(h.galat ?? {});
      setPesan(h.pesan ?? "Gagal menyimpan.");
    }
  }

  const kategoriOpsi = KATEGORI_PRODUK.includes(isian.kategori as KategoriProduk)
    ? KATEGORI_PRODUK
    : [...KATEGORI_PRODUK, isian.kategori]; // kategori yang diketik manual di Sheets tetap bisa dipilih
  const linkGambarValid = linkHttps(isian.gambar.trim());
  const hargaAngka = Number(isian.harga);
  const coretAngka = Number(isian.hargaCoret);

  return (
    <dialog
      ref={ref}
      onClose={onTutup}
      onCancel={(e) => menunggu && e.preventDefault()}
      aria-labelledby="judul-modal-produk"
      className="m-0 mt-auto h-auto max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-white p-0 text-gelap shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm sm:m-auto sm:max-w-3xl sm:rounded-2xl"
    >
      <form onSubmit={simpan} noValidate className="flex max-h-[94dvh] flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <h2 id="judul-modal-produk" className="text-lg font-extrabold">
            {produk ? "Edit Produk" : "Tambah Produk"}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            disabled={menunggu}
            aria-label="Tutup"
            className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto px-5 py-5 sm:px-6 md:grid-cols-[1fr_15rem]">
          <fieldset disabled={menunggu} className="grid content-start gap-4 sm:grid-cols-2">
            {pesan && (
              <p role="alert" className="rounded-xl bg-merah-lembut px-4 py-3 text-sm font-medium text-merah sm:col-span-2">
                {pesan}
              </p>
            )}
            <Field label="Kategori" nama="kategori" galat={galat.kategori}>
              <select id="kategori" value={isian.kategori} onChange={(e) => ubah("kategori", e.target.value)} className={kelasInput}>
                {kategoriOpsi.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <Field label="Badge" nama="badge" galat={galat.badge} opsional bantuan="Mis. Terlaris, Promo, Baru">
              <input id="badge" value={isian.badge} onChange={(e) => ubah("badge", e.target.value)} maxLength={30} className={kelasInput} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Nama Produk *" nama="nama" galat={galat.nama}>
                <input
                  id="nama"
                  value={isian.nama}
                  onChange={(e) => ubah("nama", e.target.value)}
                  maxLength={100}
                  aria-invalid={Boolean(galat.nama)}
                  className={kelasInput}
                  placeholder="Mis. Perdana simPATI 25GB"
                />
              </Field>
            </div>
            <Field label="Kuota / Nominal" nama="kuota" galat={galat.kuota} opsional>
              <input
                id="kuota"
                value={isian.kuota}
                onChange={(e) => ubah("kuota", e.target.value)}
                maxLength={60}
                className={kelasInput}
                placeholder="Mis. 25GB / 30 hari"
              />
            </Field>
            <Field label="Stok" nama="stok" galat={galat.stok}>
              <select id="stok" value={isian.stok} onChange={(e) => ubah("stok", e.target.value)} className={kelasInput}>
                {STOK.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field
              label="Harga (Rp) *"
              nama="harga"
              galat={galat.harga}
              bantuan={hargaAngka > 0 ? formatRupiah(hargaAngka) : undefined}
            >
              <input
                id="harga"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={isian.harga}
                onChange={(e) => ubah("harga", e.target.value)}
                aria-invalid={Boolean(galat.harga)}
                className={kelasInput}
              />
            </Field>
            <Field
              label="Harga Coret (Rp)"
              nama="hargaCoret"
              galat={galat.hargaCoret}
              opsional
              bantuan={coretAngka > 0 ? formatRupiah(coretAngka) : "Harga sebelum diskon"}
            >
              <input
                id="hargaCoret"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={isian.hargaCoret}
                onChange={(e) => ubah("hargaCoret", e.target.value)}
                aria-invalid={Boolean(galat.hargaCoret)}
                className={kelasInput}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Deskripsi" nama="deskripsi" galat={galat.deskripsi} opsional bantuan="Tampil maksimal 2 baris di katalog.">
                <textarea
                  id="deskripsi"
                  rows={2}
                  value={isian.deskripsi}
                  onChange={(e) => ubah("deskripsi", e.target.value)}
                  maxLength={300}
                  className={kelasInput}
                />
              </Field>
            </div>
            <Field label="Visual" nama="visual" galat={galat.visual} bantuan="Ilustrasi bila Gambar kosong.">
              <select
                id="visual"
                value={isian.visual}
                onChange={(e) => {
                  setVisualManual(true);
                  ubah("visual", e.target.value);
                }}
                className={kelasInput}
              >
                {VISUAL.map((v) => (
                  <option key={v} value={v}>
                    {v}
                    {v === VISUAL_PER_KATEGORI[isian.kategori as KategoriProduk] ? " (bawaan kategori)" : ""}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Gambar"
              nama="gambar"
              galat={galat.gambar}
              opsional
              bantuan="Link https:// langsung ke file gambar (.jpg/.png/.webp). File foto tidak disimpan di Sheets."
            >
              <input
                id="gambar"
                type="url"
                inputMode="url"
                value={isian.gambar}
                onChange={(e) => ubah("gambar", e.target.value)}
                maxLength={500}
                aria-invalid={Boolean(galat.gambar)}
                placeholder="https://…"
                className={kelasInput}
              />
            </Field>
          </fieldset>

          {/* Preview kartu */}
          <aside aria-label="Preview" className="md:sticky md:top-0">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Preview</p>
            <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
              <div className="relative aspect-[16/10]">
                {linkGambarValid && !gambarGagal ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={isian.gambar.trim()}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setGambarGagal(true)}
                    className="size-full bg-slate-100 object-cover"
                  />
                ) : (
                  <ProductArtwork kategori={isian.kategori} visual={isian.visual} kuota={isian.kuota} className="size-full" />
                )}
                {isian.badge && (
                  <span className="absolute left-2 top-2 rounded-full bg-merah px-2 py-0.5 text-[10px] font-bold text-white">
                    {isian.badge}
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-sm font-bold">{isian.nama || "Nama produk"}</p>
                <p className="mt-1 font-display text-lg font-extrabold text-merah">
                  {hargaAngka > 0 ? formatRupiah(hargaAngka) : "Rp —"}
                </p>
              </div>
            </div>
            {gambarGagal && (
              <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700">
                <ImageOff className="mt-0.5 size-3.5 shrink-0" />
                Gambar dari link ini gagal dimuat. Katalog akan memakai ilustrasi bawaan.
              </p>
            )}
          </aside>
        </div>

        <div className="flex gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            disabled={menunggu}
            className="h-12 flex-1 rounded-xl font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 sm:flex-none sm:px-6"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={menunggu}
            className="flex h-12 flex-[2] items-center justify-center gap-2 rounded-xl bg-merah font-bold text-white hover:bg-merah-tua disabled:opacity-70 sm:ml-auto sm:flex-none sm:px-8"
          >
            {menunggu ? <LoaderCircle className="size-5 animate-spin" /> : <Save className="size-4" />}
            {produk ? "Simpan Perubahan" : "Tambah Produk"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
