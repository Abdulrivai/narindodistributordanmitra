"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, revalidatePath, revalidateTag } from "next/cache";
import {
  MAKS_SALAH_MASUK,
  adalahAdmin,
  akhiriSesi,
  catatSalahMasuk,
  ipDari,
  mulaiSesi,
  resetSalahMasuk,
  sandiCocok,
  sisaKunciMasuk,
} from "@/lib/server/auth";
import { clearPendaftar, deletePendaftar } from "@/lib/data/pendaftar";
import { TAG_PENGATURAN, TAG_PRODUK } from "@/lib/data/umum";
import type { HasilAksi } from "@/lib/tipe";

/**
 * Server Action bisa dipanggil langsung lewat POST, bukan hanya dari UI.
 * Karena itu SETIAP action admin memeriksa sesi di sini.
 */
async function wajibAdmin() {
  if (!(await adalahAdmin())) throw new Error("Sesi admin tidak valid. Silakan masuk lagi.");
}

/** Hapus cache halaman publik seketika (expire: 0) supaya perubahan admin langsung tampil. */
function segarkan(tag: string) {
  revalidateTag(tag, { expire: 0 });
}

function gagal(e: unknown): HasilAksi {
  console.error("[admin]", e);
  return { ok: false, pesan: e instanceof Error ? e.message : "Terjadi kesalahan. Coba lagi." };
}

/* --------------------------------- Sesi ---------------------------------- */

export async function masuk(_: HasilAksi | null, formData: FormData): Promise<HasilAksi> {
  if (!process.env.ADMIN_PASSWORD || (process.env.SESSION_SECRET ?? "").length < 32) {
    return { ok: false, pesan: "ADMIN_PASSWORD atau SESSION_SECRET belum diatur di server." };
  }
  const ip = ipDari(await headers());
  const sisaKunci = sisaKunciMasuk(ip);
  if (sisaKunci > 0) return pesanTerkunci(sisaKunci);

  if (!sandiCocok(String(formData.get("sandi") ?? ""))) {
    const sisaCoba = catatSalahMasuk(ip);
    if (sisaCoba === 0) return pesanTerkunci(sisaKunciMasuk(ip));
    return { ok: false, pesan: `Sandi salah. Sisa percobaan: ${sisaCoba}.` };
  }
  resetSalahMasuk(ip);
  await mulaiSesi();
  redirect("/admin");
}

function pesanTerkunci(sisaMs: number): HasilAksi {
  const menit = Math.max(1, Math.ceil(sisaMs / 60_000));
  return {
    ok: false,
    pesan: `Terlalu banyak sandi salah (${MAKS_SALAH_MASUK}x). Coba lagi dalam ${menit} menit.`,
  };
}

export async function keluar() {
  await akhiriSesi();
  redirect("/admin/login");
}

/* ------------------------------ Muat ulang ------------------------------- */

/** Buang semua cache data Sheets, untuk setelah mengedit langsung di Google Sheets. */
export async function muatUlangData(): Promise<HasilAksi> {
  try {
    await wajibAdmin();
    segarkan(TAG_PRODUK);
    segarkan(TAG_PENGATURAN);
    revalidatePath("/", "layout");
    refresh();
    return { ok: true, pesan: "Data dimuat ulang dari Google Sheets." };
  } catch (e) {
    return gagal(e);
  }
}

/* ------------------------------- Pendaftar ------------------------------- */

export async function hapusPendaftar(id: string): Promise<HasilAksi> {
  try {
    await wajibAdmin();
    const ada = await deletePendaftar(String(id));
    if (!ada) return { ok: false, pesan: "Data pendaftar tidak ditemukan. Mungkin sudah dihapus." };
    refresh();
    return { ok: true, pesan: "Pendaftar dihapus." };
  } catch (e) {
    return gagal(e);
  }
}

export async function hapusSemuaPendaftar(konfirmasi: string): Promise<HasilAksi> {
  try {
    await wajibAdmin();
    if (konfirmasi !== "HAPUS") return { ok: false, pesan: 'Ketik "HAPUS" untuk konfirmasi.' };
    const jumlah = await clearPendaftar();
    refresh();
    return { ok: true, pesan: `${jumlah} data pendaftar dihapus.` };
  } catch (e) {
    return gagal(e);
  }
}

// Produk & pengaturan dikelola lewat Route Handler: /api/admin/produk dan /api/admin/pengaturan.
