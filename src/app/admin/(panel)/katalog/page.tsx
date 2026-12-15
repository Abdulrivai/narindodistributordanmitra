import type { Metadata } from "next";
import { Suspense } from "react";
import { pastikanAdmin } from "@/lib/server/auth";
import { sheetsSudahDiatur } from "@/lib/sheets";
import { listProduk } from "@/lib/data/produk";
import { bacaDaftarKategori, listPengaturan } from "@/lib/data/pengaturan";
import { JudulHalaman, Kerangka, KotakGalat, pesanDari } from "@/components/admin/UiAdmin";
import { KelolaProduk } from "@/components/admin/KelolaProduk";
import { FormPengaturanApi } from "@/components/admin/FormPengaturanApi";
import { KelolaKategori } from "@/components/admin/KelolaKategori";

export const metadata: Metadata = { title: "Katalog" };

export default function HalamanKatalogAdmin() {
  return (
    <>
      <JudulHalaman judul="Katalog Produk" sub="Pengaturan toko dan produk dari tab Produk di Google Sheets." />
      <Suspense fallback={<Kerangka />}>
        <IsiKatalog />
      </Suspense>
    </>
  );
}

async function IsiKatalog() {
  await pastikanAdmin();
  if (!sheetsSudahDiatur()) {
    return <KotakGalat pesan="Google Sheets belum dikonfigurasi. Isi GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, dan GOOGLE_PRIVATE_KEY di .env.local." />;
  }

  // Dibaca langsung dari Sheets tanpa cache, supaya admin selalu melihat data terbaru.
  let produk, pengaturan;
  try {
    [produk, pengaturan] = await Promise.all([listProduk(), listPengaturan()]);
  } catch (e) {
    return <KotakGalat pesan={pesanDari(e)} />;
  }
  const nilai = (k: string) => pengaturan.find((b) => b.kunci === k)?.nilai ?? "";
  const kategoriTersembunyi = bacaDaftarKategori(nilai("katalog_kategoriTersembunyi"));

  return (
    <div className="grid gap-8">
      <FormPengaturanApi
        judul="Pengaturan toko"
        sub="Tampil di header halaman /katalog dan dipakai di pesan WhatsApp order."
        awal={{
          katalog_storeName: nilai("katalog_storeName"),
          katalog_waNumber: nilai("katalog_waNumber"),
          katalog_subtitle: nilai("katalog_subtitle"),
        }}
        isian={[
          { kunci: "katalog_storeName", label: "Nama Toko", contoh: "Mis. Jaya Cell digiPOS" },
          { kunci: "katalog_waNumber", label: "Nomor WA Order", contoh: "6281234567890", telepon: true },
          { kunci: "katalog_subtitle", label: "Slogan", contoh: "Produk Telkomsel resmi, harga bersahabat", maks: 120 },
        ]}
      />
      <KelolaKategori produk={produk} tersembunyi={kategoriTersembunyi} />
      <KelolaProduk produk={produk} kategoriTersembunyi={kategoriTersembunyi} />
    </div>
  );
}
