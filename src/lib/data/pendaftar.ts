import "server-only";
import { bacaTab, hapusBaris, tambahBaris, teks, TAB, type Sel } from "@/lib/sheets";
import type { Pendaftar, PendaftarInput } from "@/lib/tipe";
import { buatIdPendaftaran, petaKolom, waktuSekarang } from "./umum";

/** Kolom A..J tab Pendaftar. */
const KOLOM = [
  ["ID", 0],
  ["Waktu Daftar", 1],
  ["Nama Pemilik", 2],
  ["Nama Konter", 3],
  ["No Telkomsel/WA", 4],
  ["Kategori Usaha", 5],
  ["Alamat", 6],
  ["Titik Lokasi", 7],
  ["Produk Diminati", 8],
  ["Catatan", 9],
] as const;

/** Tambah pendaftar baru di baris paling bawah. Mengembalikan data lengkap termasuk ID. */
export async function addPendaftar(data: PendaftarInput): Promise<Pendaftar> {
  const { judul } = await bacaTab(TAB.pendaftar);
  const k = petaKolom(judul, KOLOM);
  // ID & waktu selalu dibuat server, ditaruh terakhir supaya tidak bisa ditimpa isian.
  const p: Pendaftar = { ...data, id: buatIdPendaftaran(), waktuDaftar: waktuSekarang() };

  const isi: Sel[] = [];
  isi[k["ID"]] = p.id;
  isi[k["Waktu Daftar"]] = p.waktuDaftar;
  isi[k["Nama Pemilik"]] = p.namaPemilik;
  isi[k["Nama Konter"]] = p.namaKonter;
  isi[k["No Telkomsel/WA"]] = p.noHp; // string "08…": RAW menjaga 0 di depan
  isi[k["Kategori Usaha"]] = p.kategoriUsaha;
  isi[k["Alamat"]] = p.alamat;
  isi[k["Titik Lokasi"]] = p.titikLokasi;
  isi[k["Produk Diminati"]] = p.produkDiminati;
  isi[k["Catatan"]] = p.catatan;
  await tambahBaris(TAB.pendaftar, Array.from(isi, (v) => v ?? ""));
  return p;
}

/** Semua pendaftar, terbaru di atas. Selalu data terbaru (tanpa cache). */
export async function listPendaftar(): Promise<(Pendaftar & { nomorBaris: number })[]> {
  const { judul, baris } = await bacaTab(TAB.pendaftar);
  const k = petaKolom(judul, KOLOM);
  return baris
    .map((b) => {
      const s = (label: (typeof KOLOM)[number][0]) => teks(b.sel[k[label]]);
      const noHp = s("No Telkomsel/WA");
      return {
        nomorBaris: b.nomor,
        // Baris yang diisi manual tanpa ID tetap tampil; ID sementara berbasis nomor baris.
        id: s("ID") || `#${b.nomor}`,
        waktuDaftar: s("Waktu Daftar"),
        namaPemilik: s("Nama Pemilik"),
        namaKonter: s("Nama Konter"),
        // Bila sel terlanjur berformat angka (0 hilang), kembalikan 0-nya.
        noHp: /^8\d{7,12}$/.test(noHp) ? "0" + noHp : noHp,
        kategoriUsaha: s("Kategori Usaha"),
        alamat: s("Alamat"),
        titikLokasi: s("Titik Lokasi"),
        produkDiminati: s("Produk Diminati"),
        catatan: s("Catatan"),
      };
    })
    .reverse();
}

/** Hapus pendaftar berdasarkan ID. Mengembalikan false bila tidak ditemukan. */
export async function deletePendaftar(id: string): Promise<boolean> {
  const semua = await listPendaftar();
  const nomor = semua.filter((p) => p.id === id).map((p) => p.nomorBaris);
  if (nomor.length === 0) return false;
  await hapusBaris(TAB.pendaftar, nomor);
  return true;
}

/** Hapus SEMUA baris data pendaftar (baris judul tetap). Mengembalikan jumlah yang dihapus. */
export async function clearPendaftar(): Promise<number> {
  const { baris } = await bacaTab(TAB.pendaftar);
  await hapusBaris(
    TAB.pendaftar,
    baris.map((b) => b.nomor),
  );
  return baris.length;
}
