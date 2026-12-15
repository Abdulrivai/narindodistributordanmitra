import type { KunciPengaturan, Stok } from "./konstanta";

/** Satu baris tab Produk. Urutan array = urutan baris di sheet = urutan tampil. */
export type Produk = {
  id: string;
  /** Biasanya salah satu KATEGORI_PRODUK; dibiarkan string karena admin bisa mengetik bebas di Sheets. */
  kategori: string;
  badge: string;
  nama: string;
  kuota: string;
  harga: number;
  hargaCoret: number | null;
  stok: Stok;
  deskripsi: string;
  visual: string;
  /** Link https:// atau kosong. */
  gambar: string;
  /** false = disembunyikan dari katalog publik (kolom "Tampil" berisi "Tidak"). */
  tampil: boolean;
};

export type ProdukInput = Omit<Produk, "id" | "tampil">;

/** Satu baris tab Pendaftar. */
export type Pendaftar = {
  id: string;
  waktuDaftar: string;
  namaPemilik: string;
  namaKonter: string;
  noHp: string;
  kategoriUsaha: string;
  alamat: string;
  titikLokasi: string;
  produkDiminati: string;
  catatan: string;
};

export type PendaftarInput = Omit<Pendaftar, "id" | "waktuDaftar">;

export type BarisPengaturan = { kunci: string; nilai: string; keterangan: string };
export type Pengaturan = Record<KunciPengaturan, string>;

export type MitraConfig = { waNumber: string; adminName: string; clusterName: string };
export type KatalogConfig = {
  storeName: string;
  waNumber: string;
  subtitle: string;
  /** Kategori yang disembunyikan dari katalog publik. */
  kategoriTersembunyi: string[];
};

/** Hasil Server Action yang dipakai bersama useActionState. */
export type HasilAksi = {
  ok: boolean;
  pesan?: string;
  galat?: Record<string, string>;
};
