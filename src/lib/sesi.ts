/**
 * Token sesi admin: "<kedaluwarsa>.<tanda tangan HMAC-SHA256>".
 * Memakai Web Crypto supaya bisa dipakai di proxy.ts maupun Server Action.
 * SESSION_SECRET dibaca dari env server (tanpa awalan NEXT_PUBLIC_, jadi tidak pernah
 * ikut ke browser). File ini tidak diimpor oleh Client Component mana pun.
 */

export const NAMA_COOKIE = "digipos_admin";
export const UMUR_SESI_DETIK = 60 * 60 * 8; // 8 jam

const enc = new TextEncoder();

async function kunciHmac(): Promise<CryptoKey | null> {
  const rahasia = process.env.SESSION_SECRET;
  if (!rahasia || rahasia.length < 32) return null;
  return crypto.subtle.importKey("raw", enc.encode(rahasia), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

function keBase64Url(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function dariBase64Url(s: string): Uint8Array<ArrayBuffer> | null {
  try {
    const biner = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(biner, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

export async function buatToken(): Promise<string> {
  const kunci = await kunciHmac();
  if (!kunci) throw new Error("SESSION_SECRET belum diatur (minimal 32 karakter).");
  const exp = Math.floor(Date.now() / 1000) + UMUR_SESI_DETIK;
  const tanda = await crypto.subtle.sign("HMAC", kunci, enc.encode(`admin.${exp}`));
  return `${exp}.${keBase64Url(tanda)}`;
}

export async function verifikasiToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [expTeks, tandaTeks] = token.split(".");
  const exp = Number(expTeks);
  if (!Number.isInteger(exp) || exp * 1000 < Date.now() || !tandaTeks) return false;
  const kunci = await kunciHmac();
  const tanda = dariBase64Url(tandaTeks);
  if (!kunci || !tanda) return false;
  return crypto.subtle.verify("HMAC", kunci, tanda, enc.encode(`admin.${exp}`));
}
