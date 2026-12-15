// Template pesan WhatsApp katalog. Dipakai di halaman katalog, footer, dan tombol WhatsApp melayang.
// Sengaja tanpa emoji & bullet: di sebagian HP/WhatsApp Web keduanya tampil sebagai kotak aneh.
import { formatRupiah, rapikanTeksWa } from "./format";
import type { Produk } from "./tipe";

const toko = (storeName: string) => storeName.trim() || "digiPOS";

export function pesanOrder(storeName: string, p: Pick<Produk, "nama" | "kategori" | "kuota" | "harga">): string {
  return rapikanTeksWa(
    [
      `Halo Admin *${toko(storeName)}*,`,
      "",
      "Saya ingin memesan produk berikut:",
      "",
      `Produk: *${p.nama}*`,
      `Kategori: ${p.kategori || "-"}`,
      `Kuota/Detail: ${p.kuota || "-"}`,
      `Harga: *${formatRupiah(p.harga)}*`,
      "",
      "Apakah stoknya tersedia? Mohon info cara pembayarannya.",
      "",
      "Terima kasih.",
    ].join("\n"),
  );
}

export function pesanUmumKatalog(storeName: string): string {
  return rapikanTeksWa(
    `Halo Admin *${toko(storeName)}*,\n\nSaya melihat katalog Anda dan ingin menanyakan stok / melakukan pemesanan.\n\nTerima kasih.`,
  );
}
