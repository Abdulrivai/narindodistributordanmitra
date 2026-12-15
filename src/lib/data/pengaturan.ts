import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { bacaTab, hurufKolom, tambahBaris, teks, tulisRentang, TAB, type Sel } from "@/lib/sheets";
import type { BarisPengaturan, KatalogConfig, MitraConfig } from "@/lib/tipe";
import { CACHE_60_DETIK, petaKolom, TAG_PENGATURAN } from "./umum";

const KOLOM = [
  ["Kunci", 0],
  ["Nilai", 1],
  ["Keterangan", 2],
] as const;

/** Nilai cadangan bila Sheets gagal dibaca atau kunci belum diisi. */
export const MITRA_CADANGAN: MitraConfig = { waNumber: "", adminName: "Admin", clusterName: "" };
export const KATALOG_CADANGAN: KatalogConfig = { storeName: "digiPOS", waNumber: "", subtitle: "", kategoriTersembunyi: [] };

/** "by.U, Voucher Fisik" → ["by.U", "Voucher Fisik"]. */
export function bacaDaftarKategori(nilai: string | undefined): string[] {
  return (nilai ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Semua baris tab Pengaturan, selalu data terbaru (tanpa cache). Untuk admin. */
export async function listPengaturan(): Promise<BarisPengaturan[]> {
  const { judul, baris } = await bacaTab(TAB.pengaturan);
  const k = petaKolom(judul, KOLOM);
  return baris
    .map((b) => ({ kunci: teks(b.sel[k.Kunci]), nilai: teks(b.sel[k.Nilai]), keterangan: teks(b.sel[k.Keterangan]) }))
    .filter((b) => b.kunci);
}

/** Peta kunci → nilai, di-cache 60 detik dengan tag "pengaturan". Melempar galat bila Sheets gagal. */
async function petaPengaturan(): Promise<Record<string, string>> {
  "use cache";
  cacheTag(TAG_PENGATURAN);
  cacheLife(CACHE_60_DETIK);

  const peta: Record<string, string> = {};
  for (const b of await listPengaturan()) peta[b.kunci] = b.nilai;
  return peta;
}

async function petaAman(): Promise<Record<string, string> | null> {
  try {
    return await petaPengaturan();
  } catch (e) {
    console.error("[pengaturan] gagal dibaca, memakai nilai cadangan:", e);
    return null;
  }
}

/** Untuk halaman publik: tidak pernah melempar galat, memakai nilai cadangan bila perlu. */
export async function getMitraConfig(): Promise<MitraConfig> {
  const p = await petaAman();
  return {
    waNumber: p?.mitra_waNumber || MITRA_CADANGAN.waNumber,
    adminName: p?.mitra_adminName || MITRA_CADANGAN.adminName,
    clusterName: p?.mitra_clusterName || MITRA_CADANGAN.clusterName,
  };
}

/** Untuk halaman publik: tidak pernah melempar galat, memakai nilai cadangan bila perlu. */
export async function getKatalogConfig(): Promise<KatalogConfig> {
  const p = await petaAman();
  return {
    storeName: p?.katalog_storeName || KATALOG_CADANGAN.storeName,
    waNumber: p?.katalog_waNumber || KATALOG_CADANGAN.waNumber,
    subtitle: p?.katalog_subtitle || KATALOG_CADANGAN.subtitle,
    kategoriTersembunyi: bacaDaftarKategori(p?.katalog_kategoriTersembunyi),
  };
}

/**
 * Simpan { kunci: nilai }. Membaca data terbaru dulu: kunci yang sudah ada hanya diubah
 * sel Nilai-nya (Keterangan tidak disentuh); kunci yang belum ada ditambahkan di bawah.
 * Pemanggil (Server Action) wajib memanggil revalidateTag("pengaturan") sesudahnya.
 */
export async function saveSettings(data: Record<string, string>): Promise<void> {
  const { judul, baris } = await bacaTab(TAB.pengaturan);
  const k = petaKolom(judul, KOLOM);
  const kolomNilai = hurufKolom(k.Nilai);

  const ubah: { range: string; nilai: Sel[][] }[] = [];
  const baru: [string, string][] = [];
  for (const [kunci, nilai] of Object.entries(data)) {
    const ada = baris.find((b) => teks(b.sel[k.Kunci]) === kunci);
    if (ada) ubah.push({ range: `${kolomNilai}${ada.nomor}`, nilai: [[nilai]] });
    else baru.push([kunci, nilai]);
  }

  await tulisRentang(TAB.pengaturan, ubah);
  for (const [kunci, nilai] of baru) {
    const isi: Sel[] = [];
    isi[k.Kunci] = kunci;
    isi[k.Nilai] = nilai;
    isi[k.Keterangan] = "";
    await tambahBaris(TAB.pengaturan, Array.from(isi, (v) => v ?? ""));
  }
}
