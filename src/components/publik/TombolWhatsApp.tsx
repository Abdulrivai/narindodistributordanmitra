import { connection } from "next/server";
import { getKatalogConfig, getMitraConfig } from "@/lib/data/pengaturan";
import { linkWhatsApp } from "@/lib/format";
import { pesanKonsultasi } from "@/lib/pesanMitra";
import { pesanUmumKatalog } from "@/lib/pesanKatalog";
import { TombolWhatsAppKlien } from "./TombolWhatsAppKlien";

/**
 * Tombol WhatsApp melayang. Nomor dibaca di server dari tab Pengaturan:
 * halaman katalog → katalog_waNumber, halaman lain → mitra_waNumber.
 */
export async function TombolWhatsApp() {
  await connection();
  const [mitra, katalog] = await Promise.all([getMitraConfig(), getKatalogConfig()]);
  const urlMitra = linkWhatsApp(mitra.waNumber, pesanKonsultasi(mitra.adminName, mitra.clusterName));
  const urlKatalog = linkWhatsApp(katalog.waNumber, pesanUmumKatalog(katalog.storeName)) ?? urlMitra;
  return <TombolWhatsAppKlien urlMitra={urlMitra ?? urlKatalog} urlKatalog={urlKatalog} />;
}
