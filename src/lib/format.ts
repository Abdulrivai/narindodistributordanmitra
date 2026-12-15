const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(n: number): string {
  return rupiah.format(n);
}

/**
 * Ubah nomor HP Indonesia ke format 62, mis. 0812-3456-7890 / +62 812… / 812… → 6281234567890.
 * Valid = 62 diikuti 8–13 digit. Mengembalikan null bila tidak valid.
 */
export function noHp62(masukan: string): string | null {
  let n = masukan.replace(/\D/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  else if (n.startsWith("8")) n = "62" + n;
  return /^62\d{8,13}$/.test(n) ? n : null;
}

/** Tampilkan nomor sebagai "+62 812-3456-7890". Nomor tidak valid ditampilkan apa adanya. */
export function tampilWa62(masukan: string): string {
  const n = noHp62(masukan);
  if (!n) return masukan;
  const sisa = n.slice(2);
  return `+62 ${sisa.slice(0, 3)}-${sisa.slice(3, 7)}${sisa.length > 7 ? `-${sisa.slice(7)}` : ""}`;
}

/** Jumlah digit dalam teks (untuk validasi nomor 9–20 digit). */
export function jumlahDigit(s: string): number {
  return s.replace(/\D/g, "").length;
}

/** Ubah ke format lokal 08…, dipakai untuk disimpan di sheet (0 di depan dipertahankan). */
export function noHpLokal(masukan: string): string | null {
  const n = noHp62(masukan);
  return n ? "0" + n.slice(2) : null;
}

/** Tampilkan 081234567890 / 6281234567890 sebagai 0812-3456-7890. */
export function tampilNoHp(masukan: string): string {
  const lokal = noHpLokal(masukan) ?? masukan;
  return lokal.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}

/**
 * Bersihkan teks pesan WhatsApp dari karakter yang sering tampil sebagai kotak/simbol aneh
 * di sebagian HP & WhatsApp Web: emoji, bullet (•), dan spasi khusus (mis. dari format Rupiah).
 */
export function rapikanTeksWa(teks: string): string {
  return teks
    .replace(/[   ]/g, " ") // spasi tak-terputus → spasi biasa
    .replace(/[•●◦▪▫■□·∙]/g, "-") // bullet → tanda hubung
    .replace(/[\p{Extended_Pictographic}‍︎️⃣]/gu, "") // emoji
    .replace(/[​‌⁠﻿]/g, "") // karakter tak terlihat
    .replace(/[ \t]+\n/g, "\n") // spasi sisa di akhir baris
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Link wa.me, atau null bila nomor belum diatur / tidak valid. */
export function linkWhatsApp(nomor: string, pesan: string): string | null {
  const n = noHp62(nomor);
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(rapikanTeksWa(pesan))}`;
}

/** true bila string adalah link https:// yang valid. */
export function linkHttps(s: string): boolean {
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}
