"use client";

import { useMemo, useState, useTransition } from "react";
import { Download, ExternalLink, Inbox, Phone, Search, Send, Trash2 } from "lucide-react";
import { linkWhatsApp, tampilNoHp } from "@/lib/format";
import { pesanPendaftaran } from "@/lib/pesanMitra";
import type { Pendaftar } from "@/lib/tipe";
import { hapusPendaftar, hapusSemuaPendaftar } from "@/app/admin/actions";
import { kelasInput } from "@/components/ui/Field";
import { DialogKonfirmasi } from "./DialogKonfirmasi";

/** Urutan & judul = kolom tab Pendaftar. */
const KOLOM = [
  ["ID", "id"],
  ["Waktu Daftar", "waktuDaftar"],
  ["Nama Pemilik", "namaPemilik"],
  ["Nama Konter", "namaKonter"],
  ["No Telkomsel/WA", "noHp"],
  ["Kategori Usaha", "kategoriUsaha"],
  ["Alamat", "alamat"],
  ["Titik Lokasi", "titikLokasi"],
  ["Produk Diminati", "produkDiminati"],
  ["Catatan", "catatan"],
] as const satisfies readonly (readonly [string, keyof Pendaftar])[];

type Info = { ok: boolean; pesan: string } | null;

export function DaftarPendaftar({
  pendaftar,
  adminName,
  waNumber,
}: {
  pendaftar: Pendaftar[];
  adminName: string;
  waNumber: string;
}) {
  const [cari, setCari] = useState("");
  const [info, setInfo] = useState<Info>(null);
  const [hapusSatu, setHapusSatu] = useState<Pendaftar | null>(null);
  const [hapusSemua, setHapusSemua] = useState(false);
  const [menunggu, mulai] = useTransition();

  const terlihat = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return pendaftar;
    return pendaftar.filter((m) => KOLOM.some(([, k]) => m[k].toLowerCase().includes(q)));
  }, [pendaftar, cari]);

  const urlKirimUlang = (m: Pendaftar) => linkWhatsApp(waNumber, pesanPendaftaran(adminName, m));

  function konfirmasiHapusSatu() {
    if (!hapusSatu) return;
    mulai(async () => {
      const h = await hapusPendaftar(hapusSatu.id);
      setInfo({ ok: h.ok, pesan: h.pesan ?? (h.ok ? "Dihapus." : "Gagal menghapus.") });
      setHapusSatu(null);
    });
  }

  function konfirmasiHapusSemua() {
    mulai(async () => {
      const h = await hapusSemuaPendaftar("HAPUS");
      setInfo({ ok: h.ok, pesan: h.pesan ?? "" });
      setHapusSemua(false);
    });
  }

  return (
    <section>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-bold">Data pendaftar</h2>
          <p className="text-sm text-slate-500">
            {cari ? `${terlihat.length} dari ${pendaftar.length} pendaftar` : `${pendaftar.length} pendaftar · terbaru di atas`}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative sm:w-72">
            <span className="sr-only">Cari pendaftar</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama, konter, nomor, alamat…"
              className={`${kelasInput} py-2.5 pl-10 text-sm`}
            />
          </label>
          <button
            type="button"
            onClick={() => unduhCsv(terlihat)}
            disabled={terlihat.length === 0}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-gelap ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="size-4" /> Export CSV{cari ? ` (${terlihat.length})` : ""}
          </button>
          <button
            type="button"
            onClick={() => setHapusSemua(true)}
            disabled={pendaftar.length === 0}
            className="flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-merah ring-1 ring-merah/30 hover:bg-merah-lembut disabled:opacity-40"
          >
            <Trash2 className="size-4" /> Hapus semua
          </button>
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
        <div className="mt-5 flex flex-col items-center rounded-2xl bg-white py-14 text-center ring-1 ring-slate-200/70">
          <Inbox className="size-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">{cari ? "Tidak ada yang cocok dengan pencarian." : "Belum ada pendaftar."}</p>
        </div>
      ) : (
        <>
          {/* Desktop: tabel semua kolom */}
          <div className="mt-5 hidden overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70 lg:block">
            <table className="w-full min-w-[1400px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  {KOLOM.map(([label]) => (
                    <th key={label} scope="col" className="whitespace-nowrap px-3 py-3 first:pl-5">
                      {label}
                    </th>
                  ))}
                  <th scope="col" className="sticky right-0 bg-slate-50 px-3 py-3 pr-5 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {terlihat.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap py-3 pl-5 pr-3 font-mono text-xs text-slate-500">{m.id}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">{m.waktuDaftar}</td>
                    <td className="px-3 py-3 font-semibold">{m.namaPemilik}</td>
                    <td className="px-3 py-3 font-semibold">{m.namaKonter}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <NomorHp noHp={m.noHp} nama={m.namaPemilik} />
                    </td>
                    <td className="px-3 py-3 text-slate-600">{m.kategoriUsaha}</td>
                    <td className="max-w-64 px-3 py-3 whitespace-pre-line text-slate-600">{m.alamat}</td>
                    <td className="max-w-52 px-3 py-3">
                      <TitikLokasi teks={m.titikLokasi} />
                    </td>
                    <td className="max-w-52 px-3 py-3 text-slate-600">{m.produkDiminati || "-"}</td>
                    <td className="max-w-64 px-3 py-3 whitespace-pre-line text-slate-600">{m.catatan || "-"}</td>
                    <td className="sticky right-0 bg-white px-3 py-2.5 pr-5">
                      <Aksi
                        urlKirimUlang={urlKirimUlang(m)}
                        onHapus={() => setHapusSatu(m)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* HP & tablet: kartu */}
          <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:hidden">
            {terlihat.map((m) => (
              <li key={m.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{m.namaKonter || "(tanpa nama konter)"}</p>
                    <p className="truncate text-sm text-slate-500">{m.namaPemilik}</p>
                  </div>
                  <Aksi urlKirimUlang={urlKirimUlang(m)} onHapus={() => setHapusSatu(m)} />
                </div>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                  <dt className="text-slate-400">No HP</dt>
                  <dd>
                    <NomorHp noHp={m.noHp} nama={m.namaPemilik} />
                  </dd>
                  <dt className="text-slate-400">Kategori</dt>
                  <dd className="text-slate-700">{m.kategoriUsaha || "-"}</dd>
                  <dt className="text-slate-400">Alamat</dt>
                  <dd className="whitespace-pre-line text-slate-700">{m.alamat || "-"}</dd>
                  <dt className="text-slate-400">Lokasi</dt>
                  <dd className="min-w-0">
                    <TitikLokasi teks={m.titikLokasi} />
                  </dd>
                  <dt className="text-slate-400">Produk</dt>
                  <dd className="text-slate-700">{m.produkDiminati || "-"}</dd>
                  {m.catatan && (
                    <>
                      <dt className="text-slate-400">Catatan</dt>
                      <dd className="whitespace-pre-line text-slate-700">{m.catatan}</dd>
                    </>
                  )}
                </dl>
                <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-400">
                  {m.id} · {m.waktuDaftar}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}

      <DialogKonfirmasi
        buka={hapusSatu !== null}
        judul="Hapus pendaftar ini?"
        isi={
          hapusSatu && (
            <>
              <strong className="text-gelap">{hapusSatu.namaKonter || hapusSatu.namaPemilik}</strong> ({hapusSatu.id}) akan
              dihapus dari tab Pendaftar di Google Sheets.
            </>
          )
        }
        labelKonfirmasi="Hapus"
        menunggu={menunggu}
        onKonfirmasi={konfirmasiHapusSatu}
        onTutup={() => setHapusSatu(null)}
      />
      <DialogKonfirmasi
        buka={hapusSemua}
        judul={`Hapus semua ${pendaftar.length} pendaftar?`}
        isi="Semua baris data di tab Pendaftar dihapus (baris judul tetap). Bila perlu memulihkan, gunakan riwayat versi Google Sheets. Sebaiknya Export CSV dulu."
        labelKonfirmasi="Hapus semua"
        kataKunci="HAPUS"
        menunggu={menunggu}
        onKonfirmasi={konfirmasiHapusSemua}
        onTutup={() => setHapusSemua(false)}
      />
    </section>
  );
}

function Aksi({ urlKirimUlang, onHapus }: { urlKirimUlang: string | null; onHapus: () => void }) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-1">
      {urlKirimUlang ? (
        <a
          href={urlKirimUlang}
          target="_blank"
          rel="noopener noreferrer"
          title="Kirim ulang data pendaftaran ke WhatsApp admin"
          className="flex h-9 items-center gap-1.5 rounded-lg bg-wa/10 px-2.5 text-xs font-semibold text-wa-tua hover:bg-wa/20"
        >
          <Send className="size-3.5" /> Kirim ulang ke WA
        </a>
      ) : (
        <span title="Nomor WA admin belum diatur" className="px-2 text-xs text-slate-400">
          WA belum diatur
        </span>
      )}
      <button
        type="button"
        onClick={onHapus}
        aria-label="Hapus pendaftar"
        title="Hapus pendaftar"
        className="grid size-9 place-items-center rounded-lg text-slate-400 hover:bg-merah-lembut hover:text-merah"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

function NomorHp({ noHp, nama }: { noHp: string; nama: string }) {
  const url = linkWhatsApp(noHp, `Halo ${nama}, kami dari admin digiPOS terkait pendaftaran Mitra Outlet Anda.`);
  if (!url) return <span className="text-slate-700">{noHp || "-"}</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat pendaftar di WhatsApp"
      className="inline-flex items-center gap-1.5 font-semibold text-wa-tua hover:underline"
    >
      <Phone className="size-3.5" /> {tampilNoHp(noHp)}
    </a>
  );
}

function TitikLokasi({ teks }: { teks: string }) {
  if (!teks) return <span className="text-slate-400">-</span>;
  const link = teks.match(/https?:\/\/\S+?(?=\)|\s|$)/)?.[0];
  if (!link) return <span className="break-words text-slate-600">{teks}</span>;
  const label = teks.replace(link, "").replace(/[()\s]+$/, "").trim();
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 break-all font-semibold text-merah hover:underline"
    >
      <ExternalLink className="size-3.5 shrink-0" /> {label || "Buka peta"}
    </a>
  );
}

/* -------------------------------- CSV -------------------------------- */

/**
 * Unduh CSV dengan BOM UTF-8 supaya huruf/emoji tampil benar di Excel.
 * Pemisah titik koma (;) karena Excel berbahasa Indonesia memakai ; sebagai pemisah daftar.
 */
function unduhCsv(data: Pendaftar[]) {
  const sel = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const baris = [
    KOLOM.map(([label]) => sel(label)).join(";"),
    ...data.map((m) => KOLOM.map(([, k]) => sel(m[k])).join(";")),
  ];
  const blob = new Blob(["﻿" + baris.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const tgl = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD
  a.href = url;
  a.download = `pendaftar-mitra-${tgl}.csv`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
