import { tolakBilaBukanAdmin } from "@/lib/server/auth";
import { bacaBodyProduk, galatServer, segarkanKatalog } from "@/lib/server/apiProduk";
import { deleteProduk, moveProduk, setTampilProduk, updateProduk } from "@/lib/data/produk";

const tidakAda = () =>
  Response.json({ ok: false, pesan: "Produk tidak ditemukan. Mungkin sudah dihapus atau diubah di Sheets." }, { status: 404 });

/** Ubah produk. */
export async function PUT(request: Request, ctx: RouteContext<"/api/admin/produk/[id]">) {
  const tolak = await tolakBilaBukanAdmin();
  if (tolak) return tolak;
  const { id } = await ctx.params;
  const body = await bacaBodyProduk(request);
  if ("tolak" in body) return body.tolak;
  try {
    if (!(await updateProduk(id, body.data))) return tidakAda();
    segarkanKatalog();
    return Response.json({ ok: true, pesan: "Produk diperbarui." });
  } catch (e) {
    return galatServer(e);
  }
}

/** Pindah urutan: body { "arah": "up" | "down" }. Tampilkan/sembunyikan: body { "tampil": true | false }. */
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/produk/[id]">) {
  const tolak = await tolakBilaBukanAdmin();
  if (tolak) return tolak;
  const { id } = await ctx.params;
  const body = (await request.json().catch(() => null)) as { arah?: unknown; tampil?: unknown } | null;

  if (typeof body?.tampil === "boolean") {
    const tampil = body.tampil;
    try {
      if (!(await setTampilProduk(id, tampil))) return tidakAda();
      segarkanKatalog();
      return Response.json({ ok: true, pesan: tampil ? "Produk ditampilkan lagi di katalog." : "Produk disembunyikan dari katalog." });
    } catch (e) {
      return galatServer(e);
    }
  }

  const arah = body?.arah;
  if (arah !== "up" && arah !== "down") {
    return Response.json({ ok: false, pesan: 'Arah harus "up" atau "down".' }, { status: 400 });
  }
  try {
    if (!(await moveProduk(id, arah))) {
      return Response.json({ ok: false, pesan: "Produk sudah di ujung atau tidak ditemukan." }, { status: 409 });
    }
    segarkanKatalog();
    return Response.json({ ok: true });
  } catch (e) {
    return galatServer(e);
  }
}

/** Hapus produk. */
export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/produk/[id]">) {
  const tolak = await tolakBilaBukanAdmin();
  if (tolak) return tolak;
  const { id } = await ctx.params;
  try {
    if (!(await deleteProduk(id))) return tidakAda();
    segarkanKatalog();
    return Response.json({ ok: true, pesan: "Produk dihapus." });
  } catch (e) {
    return galatServer(e);
  }
}
