// Template pesan WhatsApp pendaftaran mitra. Dipakai di browser (preview & kirim) dan di admin
// (kirim ulang), jadi teksnya selalu sama di semua tempat.
// Sengaja tanpa emoji & bullet: di sebagian HP/WhatsApp Web keduanya tampil sebagai kotak aneh.
import { rapikanTeksWa } from "./format";

export type IsianMitra = {
  namaPemilik: string;
  namaKonter: string;
  noHp: string;
  kategoriUsaha: string;
  alamat: string;
  titikLokasi: string;
  /** Teks dipisah koma, mis. "Pulsa & Paket Data, Voucher Fisik Internet". */
  produkDiminati: string;
  catatan: string;
};

const atau = (v: string, cadangan = "-") => v.trim() || cadangan;

export function pesanPendaftaran(adminName: string, d: IsianMitra): string {
  return rapikanTeksWa(
    [
      `Halo Admin *${atau(adminName, "digiPOS")}*,`,
      "",
      "Saya ingin mendaftar sebagai *Mitra Outlet digiPOS*. Berikut data outlet saya:",
      "",
      "*DATA PENDAFTARAN OUTLET*",
      `Nama Pemilik: ${atau(d.namaPemilik)}`,
      `Nama Konter: ${atau(d.namaKonter)}`,
      `No. HP Telkomsel / WA: ${atau(d.noHp)}`,
      `Kategori Usaha: ${atau(d.kategoriUsaha)}`,
      `Alamat: ${atau(d.alamat)}`,
      `Titik Lokasi: ${atau(d.titikLokasi, "Akan dikirim via Share Location")}`,
      `Produk Diminati: ${atau(d.produkDiminati)}`,
      ...(d.catatan.trim() ? [`Catatan: ${d.catatan.trim()}`] : []),
      "",
      "Mohon info proses verifikasi dan aktivasinya. Saya siap melampirkan foto KTP dan foto konter.",
      "",
      "Terima kasih.",
    ].join("\n"),
  );
}

export function pesanKonsultasi(adminName: string, clusterName: string): string {
  const area = clusterName.trim() ? ` di area *${clusterName.trim()}*` : "";
  return rapikanTeksWa(
    `Halo Admin *${atau(adminName, "digiPOS")}*,\n\nSaya tertarik menjadi Mitra Outlet digiPOS${area}. Boleh dibantu info syarat dan cara aktivasinya?\n\nTerima kasih.`,
  );
}

/** "lat, lng (https://maps.google.com/?q=lat,lng)" */
export function teksTitikLokasi(lat: number, lng: number): string {
  const a = lat.toFixed(6);
  const b = lng.toFixed(6);
  return `${a}, ${b} (https://maps.google.com/?q=${a},${b})`;
}
