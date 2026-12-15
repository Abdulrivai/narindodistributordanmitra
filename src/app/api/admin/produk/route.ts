import { tolakBilaBukanAdmin } from "@/lib/server/auth";
import { bacaBodyProduk, galatServer, segarkanKatalog } from "@/lib/server/apiProduk";
import { createProduk, listProduk } from "@/lib/data/produk";

/** Semua produk, dibaca langsung dari Sheets tanpa cache. */
export async function GET() {
  const tolak = await tolakBilaBukanAdmin();
  if (tolak) return tolak;
  try {
    return Response.json({ ok: true, produk: await listProduk() });
  } catch (e) {
    return galatServer(e);
  }
}

/** Tambah produk di baris paling bawah. ID dibuat otomatis "tsel-<timestamp>". */
export async function POST(request: Request) {
  const tolak = await tolakBilaBukanAdmin();
  if (tolak) return tolak;
  const body = await bacaBodyProduk(request);
  if ("tolak" in body) return body.tolak;
  try {
    const produk = await createProduk(body.data);
    segarkanKatalog();
    return Response.json({ ok: true, pesan: "Produk ditambahkan di urutan paling bawah.", produk }, { status: 201 });
  } catch (e) {
    return galatServer(e);
  }
}
