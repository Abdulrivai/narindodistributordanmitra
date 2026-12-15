import "server-only";
import { revalidateTag } from "next/cache";
import { TAG_PRODUK } from "@/lib/data/umum";
import { galatPerField, skemaProduk } from "@/lib/validasi";
import type { ProdukInput } from "@/lib/tipe";

/** Baca & validasi body JSON produk. Mengembalikan data atau Response 400. */
export async function bacaBodyProduk(request: Request): Promise<{ data: ProdukInput } | { tolak: Response }> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return { tolak: Response.json({ ok: false, pesan: "Data tidak valid." }, { status: 400 }) };
  }
  const hasil = skemaProduk.safeParse(body);
  if (!hasil.success) {
    return {
      tolak: Response.json(
        { ok: false, pesan: "Periksa kembali isian.", galat: galatPerField(hasil.error) },
        { status: 400 },
      ),
    };
  }
  return { data: hasil.data };
}

/** Katalog publik langsung memakai data baru pada request berikutnya. */
export function segarkanKatalog() {
  revalidateTag(TAG_PRODUK, { expire: 0 });
}

export function galatServer(e: unknown): Response {
  console.error("[admin/produk]", e);
  return Response.json(
    { ok: false, pesan: e instanceof Error ? e.message : "Gagal menghubungi Google Sheets." },
    { status: 503 },
  );
}
