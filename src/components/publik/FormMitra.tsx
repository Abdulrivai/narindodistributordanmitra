"use client";

import { useRef, useState } from "react";
import {
  Camera,
  CircleCheck,
  IdCard,
  LoaderCircle,
  LocateFixed,
  MessageCircle,
  RotateCcw,
  Send,
  TriangleAlert,
} from "lucide-react";
import { KATEGORI_USAHA, PRODUK_DIMINATI } from "@/lib/konstanta";
import { linkWhatsApp } from "@/lib/format";
import { pesanPendaftaran, teksTitikLokasi, type IsianMitra } from "@/lib/pesanMitra";
import { BATAS_PENDAFTAR, rapikanPendaftar } from "@/lib/validasi";
import { Field, kelasInput } from "@/components/ui/Field";

const KOSONG: IsianMitra = {
  namaPemilik: "",
  namaKonter: "",
  noHp: "",
  kategoriUsaha: "",
  alamat: "",
  titikLokasi: "",
  produkDiminati: "",
  catatan: "",
};

type Simpan = { tahap: "proses" } | { tahap: "ok"; id: string } | { tahap: "gagal"; pesan: string };
type Selesai = { waUrl: string | null; waTerbuka: boolean; data: IsianMitra; simpan: Simpan };

export function FormMitra({ waNumber, adminName }: { waNumber: string; adminName: string }) {
  const [isian, setIsian] = useState<IsianMitra>(KOSONG);
  const [produk, setProduk] = useState<string[]>([]);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [lokasi, setLokasi] = useState<{ memuat: boolean; pesan?: string; gagal?: boolean }>({ memuat: false });
  const [selesai, setSelesai] = useState<Selesai | null>(null);
  const jebakan = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const data = { ...isian, produkDiminati: produk.join(", ") };
  const pesan = pesanPendaftaran(adminName, data);
  const waAktif = linkWhatsApp(waNumber, "") !== null;

  function ubah<K extends keyof IsianMitra>(k: K, v: string) {
    setIsian((lama) => ({ ...lama, [k]: v }));
    if (galat[k]) setGalat((lama) => Object.fromEntries(Object.entries(lama).filter(([kunci]) => kunci !== k)));
  }

  function ambilLokasi() {
    if (!("geolocation" in navigator)) {
      setLokasi({ memuat: false, gagal: true, pesan: "Perangkat tidak mendukung GPS. Isi manual atau kirim Share Location di WhatsApp." });
      return;
    }
    setLokasi({ memuat: true, pesan: "Mengambil lokasi…" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        ubah("titikLokasi", teksTitikLokasi(coords.latitude, coords.longitude));
        setLokasi({ memuat: false, pesan: `Lokasi terisi (akurasi ±${Math.round(coords.accuracy)} m).` });
      },
      (err) =>
        setLokasi({
          memuat: false,
          gagal: true,
          pesan:
            err.code === err.PERMISSION_DENIED
              ? "Akses lokasi ditolak. Izinkan lokasi di browser, atau kirim Share Location di WhatsApp nanti."
              : "Lokasi belum bisa diambil. Coba lagi di tempat terbuka, atau isi manual.",
        }),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  }

  function simpanKeServer(d: IsianMitra) {
    // keepalive: request tetap terkirim walau halaman ditinggal karena WhatsApp terbuka.
    fetch("/api/mitra/daftar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...d, website: jebakan.current?.value ?? "" }),
      keepalive: true,
    })
      .then(async (res) => {
        const j = await res.json().catch(() => ({}));
        const simpan: Simpan =
          res.ok && j.ok ? { tahap: "ok", id: String(j.id) } : { tahap: "gagal", pesan: j.pesan ?? "Gagal menyimpan." };
        setSelesai((s) => (s ? { ...s, simpan } : s));
      })
      .catch(() =>
        setSelesai((s) => (s ? { ...s, simpan: { tahap: "gagal", pesan: "Koneksi bermasalah." } } : s)),
      );
  }

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const hasil = rapikanPendaftar(data);
    if (!hasil.ok) {
      setGalat(hasil.galat);
      const pertama = Object.keys(hasil.galat)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${pertama}"]`)?.focus();
      return;
    }

    // 1) Buka WhatsApp SEKARANG, masih di dalam event klik (tanpa await) supaya tidak diblokir pop-up.
    const bersih: IsianMitra = hasil.data;
    const waUrl = linkWhatsApp(waNumber, pesanPendaftaran(adminName, bersih));
    let waTerbuka = false;
    if (waUrl) {
      const jendela = window.open(waUrl, "_blank");
      if (jendela) {
        jendela.opener = null;
        waTerbuka = true;
      }
    }

    // 2) Simpan ke Sheets di latar belakang. 3) Tampilkan notifikasi sukses.
    setSelesai({ waUrl, waTerbuka, data: bersih, simpan: { tahap: "proses" } });
    simpanKeServer(bersih);
    requestAnimationFrame(() => document.getElementById("daftar")?.scrollIntoView({ block: "start" }));
  }

  function ulangi() {
    setIsian(KOSONG);
    setProduk([]);
    setGalat({});
    setLokasi({ memuat: false });
    setSelesai(null);
  }

  const atribut = (nama: keyof IsianMitra) => ({
    id: nama,
    name: nama,
    value: isian[nama],
    maxLength: BATAS_PENDAFTAR[nama],
    "aria-invalid": Boolean(galat[nama]),
    "aria-describedby": galat[nama] ? `${nama}-galat` : undefined,
  });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
      {selesai ? (
        <KartuSukses selesai={selesai} onUlangi={ulangi} onSimpanLagi={() => {
          setSelesai((s) => (s ? { ...s, simpan: { tahap: "proses" } } : s));
          simpanKeServer(selesai.data);
        }} />
      ) : (
        <form
          ref={formRef}
          onSubmit={kirim}
          noValidate
          className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-8"
        >
          <h3 className="text-xl font-extrabold">Formulir pendaftaran</h3>
          <p className="mt-1 text-sm text-slate-500">Kolom bertanda * wajib diisi.</p>

          {Object.keys(galat).length > 0 && (
            <p role="alert" className="mt-4 rounded-xl bg-merah-lembut px-4 py-3 text-sm font-medium text-merah">
              Ada isian yang belum lengkap. Periksa kolom yang ditandai merah.
            </p>
          )}

          {/* Jebakan bot: tidak terlihat & tidak bisa difokus oleh manusia. */}
          <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
            <label>
              Website
              <input ref={jebakan} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Nama Pemilik *" nama="namaPemilik" galat={galat.namaPemilik}>
              <input
                {...atribut("namaPemilik")}
                onChange={(e) => ubah("namaPemilik", e.target.value)}
                className={kelasInput}
                autoComplete="name"
                placeholder="Sesuai KTP"
              />
            </Field>
            <Field label="Nama Konter *" nama="namaKonter" galat={galat.namaKonter}>
              <input
                {...atribut("namaKonter")}
                onChange={(e) => ubah("namaKonter", e.target.value)}
                className={kelasInput}
                autoComplete="organization"
                placeholder="Mis. Jaya Cell"
              />
            </Field>
            <Field label="No Telkomsel/WA *" nama="noHp" galat={galat.noHp} bantuan="9–20 digit, mis. 081234567890">
              <input
                {...atribut("noHp")}
                onChange={(e) => ubah("noHp", e.target.value.replace(/[^\d+\s-]/g, ""))}
                className={kelasInput}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
              />
            </Field>
            <Field label="Kategori Usaha *" nama="kategoriUsaha" galat={galat.kategoriUsaha}>
              <select
                {...atribut("kategoriUsaha")}
                onChange={(e) => ubah("kategoriUsaha", e.target.value)}
                className={`${kelasInput} ${isian.kategoriUsaha ? "" : "text-slate-400"}`}
              >
                <option value="" disabled>
                  Pilih kategori usaha
                </option>
                {KATEGORI_USAHA.map((k) => (
                  <option key={k} value={k} className="text-gelap">
                    {k}
                  </option>
                ))}
              </select>
            </Field>

            <div className="sm:col-span-2">
              <Field label="Alamat *" nama="alamat" galat={galat.alamat}>
                <textarea
                  {...atribut("alamat")}
                  onChange={(e) => ubah("alamat", e.target.value)}
                  className={kelasInput}
                  rows={3}
                  autoComplete="street-address"
                  placeholder="Jalan, nomor, kelurahan, kecamatan, kota"
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Titik Lokasi" nama="titikLokasi" galat={galat.titikLokasi} opsional>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    {...atribut("titikLokasi")}
                    onChange={(e) => ubah("titikLokasi", e.target.value)}
                    className={kelasInput}
                    placeholder="Tekan tombol, atau tempel link Google Maps"
                  />
                  <button
                    type="button"
                    onClick={ambilLokasi}
                    disabled={lokasi.memuat}
                    className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-merah ring-1 ring-merah/30 transition hover:bg-merah-lembut disabled:opacity-60"
                  >
                    {lokasi.memuat ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
                    Ambil Lokasi GPS
                  </button>
                </div>
              </Field>
              <p aria-live="polite" className={`mt-1.5 text-xs ${lokasi.gagal ? "text-amber-700" : "text-slate-500"}`}>
                {lokasi.pesan ?? "Kosongkan bila ingin mengirim Share Location langsung di WhatsApp."}
              </p>
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-semibold text-slate-700">
                Produk Diminati <span className="font-normal text-slate-400">(boleh lebih dari satu)</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {PRODUK_DIMINATI.map((p) => {
                  const dipilih = produk.includes(p);
                  return (
                    <label
                      key={p}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-merah ${
                        dipilih ? "bg-merah-lembut text-merah ring-merah/40" : "text-slate-700 ring-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="produkDiminati"
                        value={p}
                        checked={dipilih}
                        onChange={(e) =>
                          setProduk((lama) =>
                            e.target.checked
                              ? PRODUK_DIMINATI.filter((x) => x === p || lama.includes(x))
                              : lama.filter((x) => x !== p),
                          )
                        }
                        className="size-4 shrink-0 accent-merah"
                      />
                      {p}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="sm:col-span-2">
              <Field label="Catatan" nama="catatan" galat={galat.catatan} opsional>
                <textarea
                  {...atribut("catatan")}
                  onChange={(e) => ubah("catatan", e.target.value)}
                  className={kelasInput}
                  rows={2}
                  placeholder="Pertanyaan atau info tambahan"
                />
              </Field>
            </div>
          </div>

          {!waAktif && (
            <p className="mt-6 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              Nomor WhatsApp admin belum diatur. Data tetap tersimpan dan admin akan menghubungi Anda.
            </p>
          )}

          <button
            type="submit"
            className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-merah text-base font-bold text-white shadow-sm shadow-merah/30 transition hover:bg-merah-tua"
          >
            <Send className="size-5" /> Kirim Pendaftaran
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">
            WhatsApp akan terbuka dengan pesan di samping. Tinggal tekan kirim.
          </p>
        </form>
      )}

      <PreviewWa pesan={selesai ? pesanPendaftaran(adminName, selesai.data) : pesan} adminName={adminName} />
    </div>
  );
}

/* ------------------------------ Preview WA ------------------------------- */

function PreviewWa({ pesan, adminName }: { pesan: string; adminName: string }) {
  return (
    <aside aria-label="Preview pesan WhatsApp" className="lg:sticky lg:top-24">
      <div className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200/70">
        <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
          <span className="grid size-9 place-items-center rounded-full bg-white/20">
            <MessageCircle className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">Admin {adminName}</p>
            <p className="text-xs text-white/70">Preview pesan WhatsApp</p>
          </div>
        </div>
        <div className="bg-[#efeae2] p-3 sm:p-4">
          <div className="relative ml-auto max-w-[92%] rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#111b21] shadow-sm">
            <TeksWa teks={pesan} />
            <p className="mt-1 text-right text-[11px] text-[#667781]">✓✓</p>
          </div>
        </div>
      </div>
      <p className="mt-2 px-1 text-xs text-slate-500">Pesan berubah otomatis sesuai isian formulir.</p>
    </aside>
  );
}

/** Tampilkan teks dengan format WhatsApp sederhana: *tebal*. */
function TeksWa({ teks }: { teks: string }) {
  return (
    <div className="whitespace-pre-wrap break-words">
      {teks.split("\n").map((baris, i) => (
        <span key={i}>
          {baris.split(/(\*[^*\n]+\*)/g).map((bagian, j) =>
            /^\*[^*\n]+\*$/.test(bagian) ? <strong key={j}>{bagian.slice(1, -1)}</strong> : bagian,
          )}
          {"\n"}
        </span>
      ))}
    </div>
  );
}

/* ------------------------------ Kartu sukses ----------------------------- */

function KartuSukses({
  selesai,
  onUlangi,
  onSimpanLagi,
}: {
  selesai: Selesai;
  onUlangi: () => void;
  onSimpanLagi: () => void;
}) {
  const { waUrl, waTerbuka, simpan } = selesai;
  return (
    <div role="status" className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
      <span className="grid size-14 place-items-center rounded-full bg-wa/15 text-wa">
        <CircleCheck className="size-8" />
      </span>
      <h3 className="mt-4 text-2xl font-extrabold">Pendaftaran terkirim!</h3>
      <p className="mt-2 text-slate-600">
        {waUrl
          ? waTerbuka
            ? "WhatsApp sudah terbuka di tab/aplikasi baru. Tekan kirim di WhatsApp agar admin menerima pesan Anda."
            : "Browser menahan jendela WhatsApp. Tekan tombol hijau di bawah untuk membukanya."
          : "Data Anda kami terima. Admin akan menghubungi Anda lewat nomor yang Anda isi."}
      </p>

      {waUrl && (
        <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <p className="font-bold">Jangan lupa lampirkan di chat WhatsApp:</p>
          <ul className="mt-2 space-y-1.5">
            <li className="flex items-center gap-2">
              <IdCard className="size-4 shrink-0" /> Foto KTP pemilik
            </li>
            <li className="flex items-center gap-2">
              <Camera className="size-4 shrink-0" /> Foto depan konter
            </li>
          </ul>
        </div>
      )}

      <p className="mt-4 flex items-center gap-2 text-sm text-slate-500" aria-live="polite">
        {simpan.tahap === "proses" && (
          <>
            <LoaderCircle className="size-4 animate-spin" /> Mencatat pendaftaran…
          </>
        )}
        {simpan.tahap === "ok" && (
          <>
            <CircleCheck className="size-4 text-wa" /> Tercatat dengan ID <strong className="text-gelap">{simpan.id}</strong>
          </>
        )}
      </p>
      {simpan.tahap === "gagal" && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-merah-lembut px-4 py-3 text-sm text-merah">
          <span>Pendaftaran belum tercatat di sistem ({simpan.pesan}).</span>
          <button type="button" onClick={onSimpanLagi} className="font-bold underline">
            Coba lagi
          </button>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-wa px-4 font-bold text-white transition hover:bg-wa-tua"
          >
            <MessageCircle className="size-5" /> {waTerbuka ? "Buka WhatsApp lagi" : "Buka WhatsApp"}
          </a>
        )}
        <button
          type="button"
          onClick={onUlangi}
          className="flex h-12 items-center justify-center gap-2 rounded-xl px-4 font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
        >
          <RotateCcw className="size-4" /> Daftarkan outlet lain
        </button>
      </div>
    </div>
  );
}
