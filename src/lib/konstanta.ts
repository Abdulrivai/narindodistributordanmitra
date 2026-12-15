// Nilai yang dipakai bersama oleh server dan browser. Jangan taruh rahasia di sini.
// Semua nilai di bawah HARUS sama persis dengan isi Google Sheets.

/** Kolom "Kategori" di tab Produk. */
export const KATEGORI_PRODUK = ["Kartu Perdana", "Voucher Fisik", "Paket Data / Injeksi", "by.U"] as const;
export type KategoriProduk = (typeof KATEGORI_PRODUK)[number];

/** Kolom "Stok" di tab Produk. */
export const STOK = ["Tersedia", "Terbatas", "Habis"] as const;
export type Stok = (typeof STOK)[number];

/** Kolom "Visual" di tab Produk: ilustrasi bawaan bila kolom Gambar kosong. */
export const VISUAL = [
  "sim-lite",
  "sim-simpati",
  "sim-cantik",
  "byu-sim",
  "voucher-red",
  "voucher-gold",
  "digipos-data",
  "digipos-pulsa",
] as const;
export type Visual = (typeof VISUAL)[number];

/** Visual bawaan per kategori (dipakai bila kolom Visual kosong / tidak dikenal). */
export const VISUAL_PER_KATEGORI: Record<KategoriProduk, Visual> = {
  "Kartu Perdana": "sim-simpati",
  "Voucher Fisik": "voucher-red",
  "Paket Data / Injeksi": "digipos-data",
  "by.U": "byu-sim",
};

export function visualUntuk(kategori: string, visual: string): Visual {
  if ((VISUAL as readonly string[]).includes(visual)) return visual as Visual;
  return VISUAL_PER_KATEGORI[kategori as KategoriProduk] ?? "sim-simpati";
}

/** Pilihan "Kategori Usaha" di formulir pendaftaran. */
export const KATEGORI_USAHA = [
  "Konter Pulsa / HP",
  "Warung Sembako / Kelontong",
  "Minimarket / Toko Modern",
  "Perorangan / Usaha Rumahan",
  "Koperasi / Agen PPOB",
  "Lainnya",
] as const;

/** Pilihan "Produk Diminati" di formulir pendaftaran (disimpan sebagai teks dipisah koma). */
export const PRODUK_DIMINATI = [
  "Pulsa & Paket Data",
  "Kartu Perdana SimPATI / by.U",
  "Voucher Fisik Internet",
  "Modem Telkomsel Orbit",
] as const;

/** Kunci di tab Pengaturan yang dikelola aplikasi. */
export const KUNCI_PENGATURAN = [
  "mitra_waNumber",
  "mitra_adminName",
  "mitra_clusterName",
  "katalog_storeName",
  "katalog_waNumber",
  "katalog_subtitle",
] as const;
export type KunciPengaturan = (typeof KUNCI_PENGATURAN)[number];
