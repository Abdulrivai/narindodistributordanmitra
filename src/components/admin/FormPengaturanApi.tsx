"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Save } from "lucide-react";
import type { KunciPengaturan } from "@/lib/konstanta";
import { noHp62, tampilWa62 } from "@/lib/format";
import { Field, kelasInput } from "@/components/ui/Field";

export type IsianPengaturan = {
  kunci: KunciPengaturan;
  label: string;
  contoh: string;
  /** Nomor WA: otomatis diubah ke format 62 saat keluar dari kolom. */
  telepon?: boolean;
  maks?: number;
  lebar?: boolean;
};

/** Form satu bagian tab Pengaturan → PUT /api/admin/pengaturan. */
export function FormPengaturanApi({
  judul,
  sub,
  isian,
  awal,
}: {
  judul: string;
  sub: string;
  isian: IsianPengaturan[];
  awal: Partial<Record<KunciPengaturan, string>>;
}) {
  const router = useRouter();
  const [nilai, setNilai] = useState<Record<string, string>>(() =>
    Object.fromEntries(isian.map((i) => [i.kunci, awal[i.kunci] ?? ""])),
  );
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [info, setInfo] = useState<{ ok: boolean; pesan: string } | null>(null);
  const [menunggu, setMenunggu] = useState(false);

  const ubah = (k: string, v: string) => {
    setNilai((n) => ({ ...n, [k]: v }));
    setInfo(null);
  };

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setMenunggu(true);
    setInfo(null);
    try {
      const res = await fetch("/api/admin/pengaturan", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nilai),
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const j = await res.json();
      setGalat(j.galat ?? {});
      setInfo({ ok: Boolean(j.ok), pesan: j.pesan ?? (j.ok ? "Tersimpan." : "Gagal menyimpan.") });
      if (j.ok) {
        setNilai(j.data);
        router.refresh();
      }
    } catch {
      setInfo({ ok: false, pesan: "Koneksi bermasalah. Coba lagi." });
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={simpan} noValidate className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-6">
      <h2 className="font-bold">{judul}</h2>
      <p className="mt-1 text-sm text-slate-500">{sub}</p>

      <fieldset disabled={menunggu} className="mt-5 grid gap-4 md:grid-cols-3">
        {isian.map((i) => {
          const wa62 = i.telepon ? noHp62(nilai[i.kunci]) : null;
          const bantuan = i.telepon
            ? wa62
              ? `Disimpan sebagai ${wa62} · tampil ${tampilWa62(wa62)}`
              : "Format 62, mis. 6281234567890"
            : undefined;
          return (
            <div key={i.kunci} className={i.lebar ? "md:col-span-3" : undefined}>
              <Field label={i.label} nama={i.kunci} galat={galat[i.kunci]} bantuan={bantuan}>
                <input
                  id={i.kunci}
                  name={i.kunci}
                  type={i.telepon ? "tel" : "text"}
                  inputMode={i.telepon ? "tel" : undefined}
                  value={nilai[i.kunci]}
                  onChange={(e) => ubah(i.kunci, e.target.value)}
                  onBlur={() => wa62 && ubah(i.kunci, wa62)}
                  maxLength={i.maks ?? 60}
                  placeholder={i.contoh}
                  aria-invalid={Boolean(galat[i.kunci])}
                  className={kelasInput}
                />
              </Field>
            </div>
          );
        })}
      </fieldset>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={menunggu}
          className="flex h-11 items-center gap-2 rounded-xl bg-merah px-5 text-sm font-bold text-white hover:bg-merah-tua disabled:opacity-50"
        >
          {menunggu ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
          Simpan
        </button>
        {info && (
          <p role={info.ok ? "status" : "alert"} className={`text-sm font-medium ${info.ok ? "text-emerald-700" : "text-merah"}`}>
            {info.pesan}
          </p>
        )}
      </div>
    </form>
  );
}
