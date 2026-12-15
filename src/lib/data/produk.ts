import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { angka, bacaTab, hapusBaris, hurufKolom, tambahBaris, teks, tulisRentang, TAB, type BarisSheet, type Sel } from "@/lib/sheets";
import { STOK, type Stok } from "@/lib/konstanta";
import { linkHttps } from "@/lib/format";
import type { Produk, ProdukInput } from "@/lib/tipe";
import { buatIdProduk, CACHE_60_DETIK, petaKolom, susunBaris, TAG_PRODUK } from "./umum";

/** Kolom A..L tab Produk. */
const KOLOM = [
  ["ID", 0],
  ["Kategori", 1],
  ["Badge", 2],
  ["Nama Produk", 3],
  ["Kuota / Nominal", 4],
  ["Harga", 5],
  ["Harga Coret", 6],
  ["Stok", 7],
  ["Deskripsi", 8],
  ["Visual", 9],
  ["Gambar", 10],
  ["Tampil", 11],
] as const;
type Label = (typeof KOLOM)[number][0];

type ProdukBaris = Produk & { nomorBaris: number; sel: Sel[] };

function keStok(v: string): Stok {
  const cocok = STOK.find((s) => s.toLowerCase() === v.toLowerCase());
  return cocok ?? "Tersedia";
}

async function bacaProduk(): Promise<{ judul: string[]; k: Record<Label, number>; daftar: ProdukBaris[] }> {
  const { judul, baris } = await bacaTab(TAB.produk);
  const k = petaKolom(judul, KOLOM);
  const daftar: ProdukBaris[] = [];
  for (const b of baris) {
    const p = keProduk(b, k);
    if (p) daftar.push(p);
  }
  return { judul, k, daftar };
}

function keProduk(b: BarisSheet, k: Record<Label, number>): ProdukBaris | null {
  const s = (label: Label) => teks(b.sel[k[label]]);
  const nama = s("Nama Produk");
  const harga = angka(b.sel[k.Harga]);
  if (!nama || harga == null) return null; // baris tidak lengkap diabaikan
  const coret = angka(b.sel[k["Harga Coret"]]);
  const gambar = s("Gambar");
  return {
    nomorBaris: b.nomor,
    sel: b.sel,
    // Baris yang ditambah manual tanpa ID tetap tampil; ID sementara berbasis nomor baris.
    id: s("ID") || `#${b.nomor}`,
    kategori: s("Kategori"),
    badge: s("Badge"),
    nama,
    kuota: s("Kuota / Nominal"),
    harga,
    hargaCoret: coret && coret > 0 ? coret : null,
    stok: keStok(s("Stok")),
    deskripsi: s("Deskripsi"),
    visual: s("Visual"),
    gambar: linkHttps(gambar) ? gambar : "",
    // Kosong = tampil. Hanya "Tidak" (atau padanannya) yang menyembunyikan.
    tampil: !/^(tidak|no|false|0|sembunyi|disembunyikan)$/i.test(s("Tampil")),
  };
}

function tanpaInternal(p: ProdukBaris): Produk {
  return {
    id: p.id,
    kategori: p.kategori,
    badge: p.badge,
    nama: p.nama,
    kuota: p.kuota,
    harga: p.harga,
    hargaCoret: p.hargaCoret,
    stok: p.stok,
    deskripsi: p.deskripsi,
    visual: p.visual,
    gambar: p.gambar,
    tampil: p.tampil,
  };
}

function keSel(k: Record<Label, number>, id: string, p: ProdukInput): Record<number, Sel> {
  return {
    [k.ID]: id,
    [k.Kategori]: p.kategori,
    [k.Badge]: p.badge,
    [k["Nama Produk"]]: p.nama,
    [k["Kuota / Nominal"]]: p.kuota,
    [k.Harga]: p.harga,
    [k["Harga Coret"]]: p.hargaCoret ?? "",
    [k.Stok]: p.stok,
    [k.Deskripsi]: p.deskripsi,
    [k.Visual]: p.visual,
    [k.Gambar]: p.gambar,
  };
}

/* ---------------------------------- Baca ----------------------------------- */

/** Semua produk sesuai urutan baris, selalu data terbaru (tanpa cache). Untuk admin. */
export async function listProduk(): Promise<Produk[]> {
  return (await bacaProduk()).daftar.map(tanpaInternal);
}

/** Produk untuk katalog publik, di-cache 60 detik dengan tag "produk". Melempar galat bila gagal. */
async function listProdukCache(): Promise<Produk[]> {
  "use cache";
  cacheTag(TAG_PRODUK);
  cacheLife(CACHE_60_DETIK);
  return listProduk();
}

/** Untuk halaman publik: hanya produk yang tampil. Tidak pernah melempar galat. */
export async function getKatalogProduk(): Promise<{ produk: Produk[]; gagal: boolean }> {
  try {
    return { produk: (await listProdukCache()).filter((p) => p.tampil), gagal: false };
  } catch (e) {
    console.error("[produk] gagal dibaca:", e);
    return { produk: [], gagal: true };
  }
}

/* ---------------------------------- Ubah ----------------------------------- */
// Setiap fungsi di bawah membaca data TERBARU dari Sheets dulu (admin bisa mengedit langsung
// di Sheets), baru menulis. Pemanggil wajib memanggil revalidateTag("produk") sesudahnya.

export async function createProduk(data: ProdukInput): Promise<Produk> {
  const { judul } = await bacaTab(TAB.produk);
  const k = petaKolom(judul, KOLOM);
  const id = buatIdProduk();
  await tambahBaris(TAB.produk, susunBaris([], { ...keSel(k, id, data), [k.Tampil]: "Ya" }));
  return { id, ...data, tampil: true };
}

export async function updateProduk(id: string, data: ProdukInput): Promise<boolean> {
  const { k, daftar } = await bacaProduk();
  const lama = daftar.find((p) => p.id === id);
  if (!lama) return false;
  // Baris tanpa ID (diisi manual) mendapat ID permanen saat pertama kali diubah.
  const idTetap = id.startsWith("#") ? buatIdProduk() : id;
  await tulisRentang(TAB.produk, [{ range: `A${lama.nomorBaris}`, nilai: [susunBaris(lama.sel, keSel(k, idTetap, data))] }]);
  return true;
}

/** Tampilkan / sembunyikan produk di katalog publik (kolom "Tampil": "Ya" / "Tidak"). */
export async function setTampilProduk(id: string, tampil: boolean): Promise<boolean> {
  const { judul, k, daftar } = await bacaProduk();
  const target = daftar.find((p) => p.id === id);
  if (!target) return false;
  const kolom = hurufKolom(k.Tampil);
  const tulis = [{ range: `${kolom}${target.nomorBaris}`, nilai: [[tampil ? "Ya" : "Tidak"]] }];
  // Sheet lama belum punya judul kolom "Tampil": tambahkan sekali supaya jelas bagi yang membuka Sheets.
  if (!teks(judul[k.Tampil])) tulis.push({ range: `${kolom}1`, nilai: [["Tampil"]] });
  await tulisRentang(TAB.produk, tulis);
  return true;
}

export async function deleteProduk(id: string): Promise<boolean> {
  const { daftar } = await bacaProduk();
  const target = daftar.find((p) => p.id === id);
  if (!target) return false;
  await hapusBaris(TAB.produk, [target.nomorBaris]);
  return true;
}

/**
 * Geser produk satu posisi ke atas/bawah dengan menukar isi dua baris.
 * Mengembalikan false bila produk tidak ditemukan atau sudah di ujung.
 */
export async function moveProduk(id: string, arah: "up" | "down"): Promise<boolean> {
  const { daftar } = await bacaProduk();
  const i = daftar.findIndex((p) => p.id === id);
  const j = arah === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= daftar.length) return false;

  const a = daftar[i];
  const b = daftar[j];
  const panjang = Math.max(a.sel.length, b.sel.length);
  const isi = (sel: Sel[]) => Array.from({ length: panjang }, (_, x) => sel[x] ?? "");
  await tulisRentang(TAB.produk, [
    { range: `A${a.nomorBaris}`, nilai: [isi(b.sel)] },
    { range: `A${b.nomorBaris}`, nilai: [isi(a.sel)] },
  ]);
  return true;
}
