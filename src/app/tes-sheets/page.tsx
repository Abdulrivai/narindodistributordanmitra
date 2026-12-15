import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { pastikanAdmin } from "@/lib/server/auth";
import { bacaTab, sheetsSudahDiatur, TAB, teks, type IsiTab, type NamaTab } from "@/lib/sheets";
import { zonaWaktu } from "@/lib/data/umum";

// HALAMAN SEMENTARA untuk cek koneksi Google Sheets. Hapus folder src/app/tes-sheets bila sudah tidak dipakai.
// Dikunci login admin karena menampilkan data pribadi pendaftar.

export const metadata: Metadata = {
  title: "Tes Koneksi Sheets",
  robots: { index: false, follow: false },
};

export default function HalamanTesSheets() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-merah">Halaman sementara</p>
          <h1 className="text-2xl font-extrabold tracking-tight">Tes Koneksi Google Sheets</h1>
        </div>
        <Link href="/admin" className="text-sm font-semibold text-slate-500 hover:text-merah">
          ← Panel admin
        </Link>
      </div>
      <Suspense fallback={<p className="mt-8 text-slate-500">Membaca spreadsheet…</p>}>
        <IsiTes />
      </Suspense>
    </main>
  );
}

async function IsiTes() {
  await pastikanAdmin();

  if (!sheetsSudahDiatur()) {
    return (
      <Kotak jenis="galat" judul="Belum dikonfigurasi">
        Isi GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, dan GOOGLE_PRIVATE_KEY di .env.local, lalu jalankan ulang server.
      </Kotak>
    );
  }

  const daftar = [TAB.pengaturan, TAB.pendaftar, TAB.produk] as NamaTab[];
  const hasil = await Promise.all(daftar.map(ukurBacaTab));
  const semuaOk = hasil.every((h) => !h.galat);

  return (
    <div className="mt-6 space-y-8">
      <Kotak jenis={semuaOk ? "ok" : "galat"} judul={semuaOk ? "Terhubung" : "Sebagian tab gagal dibaca"}>
        Service account: {process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL} · Zona waktu: {zonaWaktu()}
      </Kotak>
      {hasil.map((h) => (
        <section key={h.tab}>
          <h2 className="text-lg font-bold">
            Tab &ldquo;{h.tab}&rdquo;{" "}
            {h.isi && (
              <span className="text-sm font-normal text-slate-500">
                · {h.isi.baris.length} baris data · {h.ms} ms
              </span>
            )}
          </h2>
          {h.galat ? (
            <div className="mt-2">
              <Kotak jenis="galat" judul="Gagal dibaca">
                {h.galat}
              </Kotak>
            </div>
          ) : (
            <TabelTab isi={h.isi!} />
          )}
        </section>
      ))}
    </div>
  );
}

/** Baca satu tab sambil mengukur lamanya. Di luar komponen supaya render tetap murni. */
async function ukurBacaTab(tab: NamaTab) {
  const mulai = performance.now();
  try {
    const isi = await bacaTab(tab);
    return { tab, isi, ms: Math.round(performance.now() - mulai), galat: null };
  } catch (e) {
    return { tab, isi: null, ms: 0, galat: e instanceof Error ? e.message : String(e) };
  }
}

function TabelTab({ isi }: { isi: IsiTab }) {
  const lebar = Math.max(isi.judul.length, ...isi.baris.map((b) => b.sel.length));
  return (
    <div className="mt-2 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-3 py-2 font-semibold">#</th>
            {Array.from({ length: lebar }, (_, i) => (
              <th key={i} className="whitespace-nowrap px-3 py-2 font-semibold">
                {isi.judul[i] || <span className="text-merah">(tanpa judul)</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {isi.baris.length === 0 ? (
            <tr>
              <td colSpan={lebar + 1} className="px-3 py-6 text-center text-slate-400">
                Belum ada data.
              </td>
            </tr>
          ) : (
            isi.baris.map((b) => (
              <tr key={b.nomor} className="align-top">
                <td className="px-3 py-2 text-slate-400">{b.nomor}</td>
                {Array.from({ length: lebar }, (_, i) => (
                  <td key={i} className="max-w-64 px-3 py-2">
                    <span className="line-clamp-3 break-words">{teks(b.sel[i])}</span>
                    {typeof b.sel[i] === "number" && <span className="text-[10px] text-sky-600"> angka</span>}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function Kotak({ jenis, judul, children }: { jenis: "ok" | "galat"; judul: string; children: React.ReactNode }) {
  const ok = jenis === "ok";
  const Ikon = ok ? CircleCheck : TriangleAlert;
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl p-4 text-sm ring-1 ${
        ok ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"
      }`}
    >
      <Ikon className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-semibold">{judul}</p>
        <p className="mt-0.5 break-words">{children}</p>
      </div>
    </div>
  );
}
