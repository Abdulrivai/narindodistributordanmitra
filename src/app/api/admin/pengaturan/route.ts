import { revalidateTag } from "next/cache";
import { tolakBilaBukanAdmin } from "@/lib/server/auth";
import { saveSettings } from "@/lib/data/pengaturan";
import { TAG_PENGATURAN } from "@/lib/data/umum";
import { galatPerField, skemaPengaturanKatalog, skemaPengaturanMitra } from "@/lib/validasi";

/**
 * Simpan satu bagian pengaturan ke tab Pengaturan:
 * - mitra:   { mitra_waNumber, mitra_adminName, mitra_clusterName }
 * - katalog: { katalog_storeName, katalog_waNumber, katalog_subtitle }
 * Hanya kunci bagian yang dikirim yang ditulis; bagian lain tidak tersentuh.
 */
export async function PUT(request: Request) {
  const tolak = await tolakBilaBukanAdmin();
  if (tolak) return tolak;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, pesan: "Data tidak valid." }, { status: 400 });
  }
  const kunci = Object.keys(body);
  const skema = kunci.some((k) => k.startsWith("katalog_"))
    ? skemaPengaturanKatalog
    : kunci.some((k) => k.startsWith("mitra_"))
      ? skemaPengaturanMitra
      : null;
  if (!skema) {
    return Response.json({ ok: false, pesan: "Tidak ada pengaturan yang dikirim." }, { status: 400 });
  }

  const hasil = skema.safeParse(body);
  if (!hasil.success) {
    return Response.json(
      { ok: false, pesan: "Periksa kembali isian.", galat: galatPerField(hasil.error) },
      { status: 400 },
    );
  }

  try {
    await saveSettings(hasil.data);
  } catch (e) {
    console.error("[pengaturan] gagal menyimpan", e);
    return Response.json(
      { ok: false, pesan: e instanceof Error ? e.message : "Gagal menyimpan ke Google Sheets." },
      { status: 503 },
    );
  }
  // Langsung kedaluwarsa supaya halaman publik memakai nilai baru pada request berikutnya.
  revalidateTag(TAG_PENGATURAN, { expire: 0 });
  return Response.json({ ok: true, pesan: "Pengaturan disimpan.", data: hasil.data });
}
