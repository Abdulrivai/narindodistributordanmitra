import type { Metadata } from "next";
import { Suspense } from "react";
import { pastikanAdmin } from "@/lib/server/auth";
import { sheetsSudahDiatur } from "@/lib/sheets";
import { listPendaftar } from "@/lib/data/pendaftar";
import { listPengaturan, MITRA_CADANGAN } from "@/lib/data/pengaturan";
import { JudulHalaman, Kerangka, KotakGalat, pesanDari } from "@/components/admin/UiAdmin";
import { DaftarPendaftar } from "@/components/admin/DaftarPendaftar";
import { FormPengaturanApi } from "@/components/admin/FormPengaturanApi";

export const metadata: Metadata = { title: "Mitra" };

export default function HalamanMitraAdmin() {
  return (
    <>
      <JudulHalaman judul="Mitra Outlet" sub="Pengaturan pendaftaran dan data dari tab Pendaftar di Google Sheets." />
      <Suspense fallback={<Kerangka baris={3} />}>
        <IsiMitra />
      </Suspense>
    </>
  );
}

async function IsiMitra() {
  await pastikanAdmin();
  if (!sheetsSudahDiatur()) {
    return <KotakGalat pesan="Google Sheets belum dikonfigurasi. Isi GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, dan GOOGLE_PRIVATE_KEY di .env.local." />;
  }

  let pendaftar, pengaturan;
  try {
    [pendaftar, pengaturan] = await Promise.all([listPendaftar(), listPengaturan()]);
  } catch (e) {
    return <KotakGalat pesan={pesanDari(e)} />;
  }
  const nilai = (k: string) => pengaturan.find((b) => b.kunci === k)?.nilai ?? "";
  const awal = {
    mitra_waNumber: nilai("mitra_waNumber"),
    mitra_adminName: nilai("mitra_adminName"),
    mitra_clusterName: nilai("mitra_clusterName"),
  };

  return (
    <div className="grid gap-8">
      <FormPengaturanApi
        judul="Pengaturan pendaftaran"
        sub="Dipakai di halaman /mitra dan pesan WhatsApp pendaftaran."
        awal={awal}
        isian={[
          { kunci: "mitra_waNumber", label: "Nomor WA admin", contoh: "6281234567890", telepon: true },
          { kunci: "mitra_adminName", label: "Nama admin", contoh: "Mis. Rina" },
          { kunci: "mitra_clusterName", label: "Wilayah / cluster", contoh: "Mis. Makassar Kota" },
        ]}
      />
      <DaftarPendaftar
        pendaftar={pendaftar}
        adminName={awal.mitra_adminName || MITRA_CADANGAN.adminName}
        waNumber={awal.mitra_waNumber}
      />
    </div>
  );
}
