import { addPendaftar } from "@/lib/data/pendaftar";
import { bolehMencoba, ipDari } from "@/lib/server/auth";
import { rapikanPendaftar } from "@/lib/validasi";

/**
 * Simpan pendaftaran mitra ke tab Pendaftar.
 * Dipanggil browser dengan fetch keepalive SETELAH WhatsApp dibuka, jadi balasannya
 * sering tidak dibaca; validasi utama juga sudah dijalankan di browser dengan aturan yang sama.
 */
export async function POST(request: Request) {
  if (!bolehMencoba(`mitra:${ipDari(request.headers)}`, 5, 10 * 60_000)) {
    return Response.json(
      { ok: false, pesan: "Terlalu banyak pendaftaran dari jaringan ini. Coba lagi beberapa menit lagi." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ ok: false, pesan: "Data tidak valid." }, { status: 400 });
  }

  // Jebakan bot: kolom "website" tersembunyi dari manusia. Bila terisi, pura-pura berhasil tanpa menyimpan.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true, id: "-" });
  }

  const hasil = rapikanPendaftar(body);
  if (!hasil.ok) {
    return Response.json({ ok: false, pesan: "Periksa kembali isian.", galat: hasil.galat }, { status: 400 });
  }

  try {
    const p = await addPendaftar(hasil.data);
    return Response.json({ ok: true, id: p.id, waktuDaftar: p.waktuDaftar });
  } catch (e) {
    console.error("[mitra] gagal menyimpan", e);
    return Response.json({ ok: false, pesan: "Pendaftaran belum tersimpan. Coba lagi sebentar." }, { status: 503 });
  }
}
