import { z } from "zod";
import { KATEGORI_USAHA, KUNCI_PENGATURAN, STOK, VISUAL } from "./konstanta";
import { jumlahDigit, linkHttps, noHp62 } from "./format";
import type { PendaftarInput } from "./tipe";

const teks = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} wajib diisi.` })
    .trim()
    .min(min, min <= 1 ? `${label} wajib diisi.` : `${label} minimal ${min} karakter.`)
    .max(max, `${label} maksimal ${max} karakter.`);

const opsional = (label: string, max: number) =>
  z.string().trim().max(max, `${label} maksimal ${max} karakter.`).default("");

/* -------------------------------- Pendaftar -------------------------------- */

/** Panjang maksimal tiap kolom; teks yang lebih panjang dipotong, bukan ditolak. */
export const BATAS_PENDAFTAR = {
  namaPemilik: 100,
  namaKonter: 100,
  noHp: 20,
  kategoriUsaha: 60,
  alamat: 500,
  titikLokasi: 300,
  produkDiminati: 300,
  catatan: 500,
} as const satisfies Record<keyof PendaftarInput, number>;

type HasilPendaftar = { ok: true; data: PendaftarInput } | { ok: false; galat: Record<string, string> };

/**
 * Rapikan & validasi isian pendaftaran. Dipakai di browser (sebelum membuka WhatsApp)
 * dan di server (POST /api/mitra/daftar), jadi aturannya selalu sama.
 */
export function rapikanPendaftar(masukan: Record<string, unknown>): HasilPendaftar {
  const BOLEH_MULTIBARIS = new Set<keyof PendaftarInput>(["alamat", "catatan"]);
  const ambil = (k: keyof PendaftarInput) => {
    const v = masukan[k];
    let s = Array.isArray(v) ? v.map(String).join(", ") : typeof v === "string" ? v : "";
    if (!BOLEH_MULTIBARIS.has(k)) s = s.replace(/\s+/g, " ");
    return s.trim().slice(0, BATAS_PENDAFTAR[k]);
  };

  const noHp = ambil("noHp").replace(/[^\d+]/g, "").slice(0, BATAS_PENDAFTAR.noHp);
  const produk = ambil("produkDiminati")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const data: PendaftarInput = {
    namaPemilik: ambil("namaPemilik"),
    namaKonter: ambil("namaKonter"),
    noHp,
    kategoriUsaha: ambil("kategoriUsaha"),
    alamat: ambil("alamat"),
    titikLokasi: ambil("titikLokasi"),
    produkDiminati: [...new Set(produk)].join(", ").slice(0, BATAS_PENDAFTAR.produkDiminati),
    catatan: ambil("catatan"),
  };

  const galat: Record<string, string> = {};
  if (!data.namaPemilik) galat.namaPemilik = "Nama pemilik wajib diisi.";
  if (!data.namaKonter) galat.namaKonter = "Nama konter wajib diisi.";
  const digit = jumlahDigit(noHp);
  if (!noHp) galat.noHp = "Nomor Telkomsel/WA wajib diisi.";
  else if (digit < 9 || digit > 20) galat.noHp = "Nomor harus 9–20 digit. Contoh: 081234567890.";
  if (!(KATEGORI_USAHA as readonly string[]).includes(data.kategoriUsaha)) galat.kategoriUsaha = "Pilih kategori usaha.";
  if (!data.alamat) galat.alamat = "Alamat wajib diisi.";

  return Object.keys(galat).length ? { ok: false, galat } : { ok: true, data };
}

/* ---------------------------------- Produk --------------------------------- */

const rupiah = (label: string) =>
  z.coerce
    .number({ error: `${label} harus berupa angka.` })
    .int(`${label} harus bilangan bulat.`)
    .min(0, `${label} tidak boleh negatif.`)
    .max(100_000_000, `${label} terlalu besar.`);

export const skemaProduk = z
  .object({
    kategori: teks("Kategori", 1, 60),
    badge: opsional("Badge", 30),
    nama: teks("Nama produk", 2, 100),
    kuota: opsional("Kuota / nominal", 60),
    harga: rupiah("Harga").refine((v) => v > 0, "Harga wajib diisi."),
    hargaCoret: z.preprocess((v) => (v === "" || v == null ? null : v), rupiah("Harga coret").nullable()),
    stok: z.enum(STOK, { error: "Pilih status stok." }),
    deskripsi: opsional("Deskripsi", 300),
    visual: z
      .string()
      .trim()
      .default("")
      .refine((v) => v === "" || (VISUAL as readonly string[]).includes(v), "Pilih visual dari daftar."),
    gambar: z
      .string()
      .trim()
      .max(500)
      .refine((v) => v === "" || linkHttps(v), "Gambar harus kosong atau link yang diawali https://")
      .default(""),
  })
  .refine((p) => p.hargaCoret == null || p.hargaCoret > p.harga, {
    path: ["hargaCoret"],
    message: "Harga coret harus lebih besar dari harga.",
  });

/* -------------------------------- Pengaturan ------------------------------- */

/** Nomor WA otomatis diubah ke format 62 (0812… / +62 812… / 812… → 62812…). */
const nomorWa = z
  .string()
  .trim()
  .refine((v) => v === "" || noHp62(v) !== null, "Nomor WhatsApp tidak valid. Harus 62 diikuti 8–13 digit, mis. 6281234567890.")
  .transform((v) => (v === "" ? "" : noHp62(v)!));

export const skemaPengaturanMitra = z.object({
  mitra_waNumber: nomorWa.refine((v) => v !== "", "Nomor WhatsApp wajib diisi."),
  mitra_adminName: teks("Nama admin", 1, 60),
  mitra_clusterName: opsional("Wilayah / cluster", 60),
});

export const skemaPengaturanKatalog = z.object({
  katalog_storeName: teks("Nama toko", 1, 60),
  katalog_waNumber: nomorWa.refine((v) => v !== "", "Nomor WhatsApp order wajib diisi."),
  katalog_subtitle: opsional("Slogan", 120),
});

export const skemaPengaturan = skemaPengaturanMitra.extend(skemaPengaturanKatalog.shape) satisfies z.ZodType<
  Record<(typeof KUNCI_PENGATURAN)[number], string>
>;

/* --------------------------------- Utilitas -------------------------------- */

/** Ubah issue zod menjadi { namaField: pesan } (pesan pertama per field). */
export function galatPerField(error: z.ZodError): Record<string, string> {
  const hasil: Record<string, string> = {};
  for (const issue of error.issues) {
    const kunci = String(issue.path[0] ?? "_");
    if (!hasil[kunci]) hasil[kunci] = issue.message;
  }
  return hasil;
}
