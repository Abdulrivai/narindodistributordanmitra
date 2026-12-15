import "server-only";
import { randomBytes } from "node:crypto";
import { indeksKolom, type Sel } from "@/lib/sheets";

export const TAG_PENGATURAN = "pengaturan";
export const TAG_PRODUK = "produk";

/** Profil cache halaman publik: segar 60 detik, lalu diperbarui di latar belakang. */
export const CACHE_60_DETIK = { stale: 60, revalidate: 60, expire: 3600 };

export function zonaWaktu(): string {
  return process.env.APP_TIMEZONE || "Asia/Makassar";
}

/** Waktu sekarang di APP_TIMEZONE, format "11 Des 2026 15.40". */
export function waktuSekarang(): string {
  const bagian = Object.fromEntries(
    new Intl.DateTimeFormat("id-ID", {
      timeZone: zonaWaktu(),
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return `${bagian.day} ${bagian.month} ${bagian.year} ${bagian.hour}.${bagian.minute}`;
}

/** ID unik pendek, mis. buatId("PRD") → "PRD-7F3A9C". */
export function buatId(awalan: string): string {
  return `${awalan}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

/** ID produk baru, mis. "tsel-1765438800000". */
export function buatIdProduk(): string {
  return `tsel-${Date.now()}`;
}

/** ID pendaftaran, mis. "REG-1765438800000-7F3A". */
export function buatIdPendaftaran(): string {
  return `REG-${Date.now()}-${randomBytes(2).toString("hex").toUpperCase()}`;
}

/** Definisi kolom: judul di baris 1 + posisi cadangan (0 = kolom A). */
export type Kolom = readonly (readonly [label: string, posisi: number])[];

/** Petakan label → indeks kolom berdasarkan judul sheet yang sebenarnya. */
export function petaKolom<K extends Kolom>(judul: string[], kolom: K): Record<K[number][0], number> {
  const peta = {} as Record<string, number>;
  for (const [label, posisi] of kolom) peta[label] = indeksKolom(judul, label, posisi);
  return peta as Record<K[number][0], number>;
}

/** Salin isi baris lama lalu timpa kolom tertentu. Kolom lain (mis. tambahan admin) tetap utuh. */
export function susunBaris(lama: Sel[], ubahan: Record<number, Sel>): Sel[] {
  const panjang = Math.max(lama.length, ...Object.keys(ubahan).map((k) => Number(k) + 1));
  const baru: Sel[] = Array.from({ length: panjang }, (_, i) => lama[i] ?? "");
  for (const [i, v] of Object.entries(ubahan)) baru[Number(i)] = v;
  return baru;
}
