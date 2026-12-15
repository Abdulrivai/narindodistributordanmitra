import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NAMA_COOKIE, UMUR_SESI_DETIK, buatToken, verifikasiToken } from "@/lib/sesi";

export function sandiCocok(masukan: string): boolean {
  const sandi = process.env.ADMIN_PASSWORD;
  if (!sandi) return false;
  // Bandingkan hash dengan panjang tetap supaya waktu pembandingan tidak membocorkan isi sandi.
  const a = createHash("sha256").update(masukan).digest();
  const b = createHash("sha256").update(sandi).digest();
  return timingSafeEqual(a, b);
}

export async function mulaiSesi() {
  const toko = await cookies();
  toko.set(NAMA_COOKIE, await buatToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: UMUR_SESI_DETIK,
  });
}

export async function akhiriSesi() {
  (await cookies()).delete(NAMA_COOKIE);
}

export async function adalahAdmin(): Promise<boolean> {
  const token = (await cookies()).get(NAMA_COOKIE)?.value;
  // verifikasiToken membaca Date.now() (cek kedaluwarsa). Dengan partialPrefetching,
  // cookies() bisa sudah tersedia saat prerender, jadi tunda pembacaan waktu ke request.
  await io();
  return verifikasiToken(token);
}

/** Dipakai di halaman admin: arahkan ke halaman masuk bila belum login. */
export async function pastikanAdmin() {
  if (!(await adalahAdmin())) redirect("/admin/login");
}

/* ---------------- Pembatas percobaan sederhana (per instance server) --------------- */

const percobaan = new Map<string, { jumlah: number; sampai: number }>();

/**
 * true bila `kunci` masih boleh mencoba. Batasnya `maks` kali per `jendelaMs`.
 * Disimpan di memori, jadi cukup untuk menahan spam ringan, bukan serangan terdistribusi.
 */
export function bolehMencoba(kunci: string, maks: number, jendelaMs: number): boolean {
  const sekarang = Date.now();
  if (percobaan.size > 5000) {
    for (const [k, v] of percobaan) if (v.sampai < sekarang) percobaan.delete(k);
  }
  const data = percobaan.get(kunci);
  if (!data || data.sampai < sekarang) {
    percobaan.set(kunci, { jumlah: 1, sampai: sekarang + jendelaMs });
    return true;
  }
  data.jumlah += 1;
  return data.jumlah <= maks;
}

/* ------------------- Kunci login: 5x sandi salah → 5 menit per IP ------------------- */

export const MAKS_SALAH_MASUK = 5;
const LAMA_KUNCI_MS = 5 * 60_000;
const salahMasuk = new Map<string, { jumlah: number; kunciSampai: number }>();

/** Sisa waktu terkunci (ms) untuk IP ini; 0 bila boleh mencoba. */
export function sisaKunciMasuk(ip: string): number {
  const data = salahMasuk.get(ip);
  if (!data || data.kunciSampai === 0) return 0;
  const sisa = data.kunciSampai - Date.now();
  if (sisa > 0) return sisa;
  salahMasuk.delete(ip); // masa kunci habis: hitungan mulai dari nol lagi
  return 0;
}

/** Catat satu sandi salah. Mengembalikan sisa percobaan (0 = baru saja terkunci). */
export function catatSalahMasuk(ip: string): number {
  if (salahMasuk.size > 5000) {
    const sekarang = Date.now();
    for (const [k, v] of salahMasuk) if (v.kunciSampai !== 0 && v.kunciSampai < sekarang) salahMasuk.delete(k);
  }
  const data = salahMasuk.get(ip) ?? { jumlah: 0, kunciSampai: 0 };
  data.jumlah += 1;
  if (data.jumlah >= MAKS_SALAH_MASUK) data.kunciSampai = Date.now() + LAMA_KUNCI_MS;
  salahMasuk.set(ip, data);
  return Math.max(0, MAKS_SALAH_MASUK - data.jumlah);
}

export function resetSalahMasuk(ip: string) {
  salahMasuk.delete(ip);
}

/* ------------------------------- API admin ------------------------------- */

/**
 * Untuk Route Handler di /api/admin/*: null bila sesi valid, atau Response 401.
 *   const tolak = await tolakBilaBukanAdmin(); if (tolak) return tolak;
 */
export async function tolakBilaBukanAdmin(): Promise<Response | null> {
  if (await adalahAdmin()) return null;
  return Response.json({ ok: false, pesan: "Belum login sebagai admin." }, { status: 401 });
}

export function ipDari(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "lokal";
}
