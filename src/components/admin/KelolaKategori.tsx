"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { KATEGORI_PRODUK } from "@/lib/konstanta";
import type { Produk } from "@/lib/tipe";

/**
 * Tampilkan / sembunyikan satu kategori sekaligus di katalog publik.
 * Disimpan ke tab Pengaturan (kunci katalog_kategoriTersembunyi). Produknya tidak diubah atau dihapus.
 */
export function KelolaKategori({ produk, tersembunyi }: { produk: Produk[]; tersembunyi: string[] }) {
  const router = useRouter();
  const [daftar, setDaftar] = useState(tersembunyi);
  const [sibuk, setSibuk] = useState<string | null>(null);
  const [galat, setGalat] = useState("");

  // Kategori bawaan + kategori yang diketik manual di Sheets + yang tersimpan tersembunyi.
  const semua = [...new Set([...KATEGORI_PRODUK, ...produk.map((p) => p.kategori).filter(Boolean), ...tersembunyi])];

  async function ubah(kategori: string) {
    const lama = daftar;
    const baru = lama.includes(kategori) ? lama.filter((k) => k !== kategori) : [...lama, kategori];
    setDaftar(baru); // langsung terlihat; dikembalikan bila gagal
    setSibuk(kategori);
    setGalat("");
    try {
      const res = await fetch("/api/admin/kategori", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tersembunyi: baru }),
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const h = (await res.json()) as { ok: boolean; pesan?: string };
      if (!h.ok) throw new Error(h.pesan ?? "Gagal menyimpan.");
      router.refresh();
    } catch (e) {
      setDaftar(lama);
      setGalat(e instanceof Error && e.message ? e.message : "Koneksi bermasalah. Coba lagi.");
    } finally {
      setSibuk(null);
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-6">
      <h2 className="font-bold">Kategori di katalog</h2>
      <p className="text-sm text-slate-500">
        Kategori yang disembunyikan beserta semua produknya tidak tampil di /katalog. Produknya tetap tersimpan, tinggal
        ditampilkan lagi kapan saja.
      </p>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {semua.map((k) => {
          const tampil = !daftar.includes(k);
          const jumlah = produk.filter((p) => p.kategori === k).length;
          return (
            <li
              key={k}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 ring-1 transition ${
                tampil ? "bg-white ring-slate-200" : "bg-slate-50 ring-slate-200/70"
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className={`truncate font-semibold ${tampil ? "text-gelap" : "text-slate-400 line-through"}`}>{k}</p>
                <p className="text-xs text-slate-500">
                  {jumlah} produk · {tampil ? "Tampil di katalog" : "Disembunyikan"}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={tampil}
                aria-label={`${tampil ? "Sembunyikan" : "Tampilkan"} kategori ${k}`}
                onClick={() => ubah(k)}
                disabled={sibuk !== null}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition disabled:opacity-50 ${
                  tampil
                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                }`}
              >
                {sibuk === k ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : tampil ? (
                  <Eye className="size-4" />
                ) : (
                  <EyeOff className="size-4" />
                )}
                {tampil ? "Tampil" : "Tersembunyi"}
              </button>
            </li>
          );
        })}
      </ul>

      {galat && (
        <p role="alert" className="mt-3 rounded-xl bg-merah-lembut px-4 py-3 text-sm font-medium text-merah">
          {galat}
        </p>
      )}
    </section>
  );
}
