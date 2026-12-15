import { revalidateTag } from "next/cache";
import { z } from "zod";
import { tolakBilaBukanAdmin } from "@/lib/server/auth";
import { saveSettings } from "@/lib/data/pengaturan";
import { TAG_PENGATURAN } from "@/lib/data/umum";

const skema = z.object({
  tersembunyi: z.array(z.string().trim().min(1).max(60).refine((s) => !s.includes(","), "Nama kategori tidak boleh berisi koma.")).max(30),
});

/** Simpan daftar kategori yang disembunyikan dari katalog publik. Body: { "tersembunyi": ["by.U", …] }. */
export async function PUT(request: Request) {
  const tolak = await tolakBilaBukanAdmin();
  if (tolak) return tolak;

  const hasil = skema.safeParse(await request.json().catch(() => null));
  if (!hasil.success) return Response.json({ ok: false, pesan: "Data kategori tidak valid." }, { status: 400 });

  const daftar = [...new Set(hasil.data.tersembunyi)];
  try {
    await saveSettings({ katalog_kategoriTersembunyi: daftar.join(", ") });
  } catch (e) {
    console.error("[admin/kategori]", e);
    return Response.json(
      { ok: false, pesan: e instanceof Error ? e.message : "Gagal menghubungi Google Sheets." },
      { status: 503 },
    );
  }
  revalidateTag(TAG_PENGATURAN, { expire: 0 });
  return Response.json({ ok: true, tersembunyi: daftar });
}
