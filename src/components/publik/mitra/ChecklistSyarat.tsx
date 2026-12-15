"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const SYARAT = [
  { judul: "KTP pemilik", isi: "KTP asli yang masih berlaku, atas nama pemilik outlet." },
  { judul: "Nomor Telkomsel aktif", isi: "Dipakai sebagai nomor ID digiPOS dan untuk WhatsApp." },
  { judul: "Foto depan konter", isi: "Tampak depan tempat usaha, papan nama terlihat jelas." },
  { judul: "Selfie dengan KTP", isi: "Foto wajah pemilik sambil memegang KTP." },
  { judul: "Alamat lengkap", isi: "Jalan, nomor, kelurahan, kecamatan, kota. Lebih baik dengan titik lokasi." },
];

export function ChecklistSyarat() {
  const [siap, setSiap] = useState<boolean[]>(() => SYARAT.map(() => false));
  const jumlah = siap.filter(Boolean).length;
  const lengkap = jumlah === SYARAT.length;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">Centang yang sudah Anda siapkan</p>
        <p
          aria-live="polite"
          className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${lengkap ? "bg-wa/15 text-wa-tua" : "bg-slate-100 text-slate-600"}`}
        >
          {jumlah} dari {SYARAT.length} siap
        </p>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label="Kesiapan dokumen"
        aria-valuemin={0}
        aria-valuemax={SYARAT.length}
        aria-valuenow={jumlah}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${lengkap ? "bg-wa" : "bg-merah"}`}
          style={{ width: `${(jumlah / SYARAT.length) * 100}%` }}
        />
      </div>

      <ul className="mt-5 grid gap-2.5">
        {SYARAT.map((s, i) => (
          <li key={s.judul}>
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 transition ${
                siap[i] ? "bg-wa/5 ring-wa/40" : "ring-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={siap[i]}
                onChange={(e) => setSiap((lama) => lama.map((v, j) => (j === i ? e.target.checked : v)))}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg ring-2 transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-merah ${
                  siap[i] ? "bg-wa text-white ring-wa" : "bg-white text-transparent ring-slate-300"
                }`}
              >
                <Check className="size-4" strokeWidth={3} />
              </span>
              <span>
                <span className={`block font-semibold ${siap[i] ? "text-gelap" : "text-slate-800"}`}>{s.judul}</span>
                <span className="block text-sm text-slate-500">{s.isi}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      {lengkap && (
        <a
          href="#daftar"
          className="mt-4 block rounded-xl bg-wa/10 px-4 py-3 text-center text-sm font-semibold text-wa-tua hover:bg-wa/15"
        >
          Semua siap! Lanjut isi formulir pendaftaran ↓
        </a>
      )}
    </div>
  );
}
