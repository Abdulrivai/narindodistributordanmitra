"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { kelasInput } from "@/components/ui/Field";

/**
 * Dialog konfirmasi modal (elemen <dialog>), pengganti window.confirm.
 * Bila `kataKunci` diisi, tombol konfirmasi baru aktif setelah kata itu diketik persis.
 */
export function DialogKonfirmasi({
  buka,
  judul,
  isi,
  labelKonfirmasi,
  kataKunci,
  menunggu = false,
  onKonfirmasi,
  onTutup,
}: {
  buka: boolean;
  judul: string;
  isi: React.ReactNode;
  labelKonfirmasi: string;
  kataKunci?: string;
  menunggu?: boolean;
  onKonfirmasi: () => void;
  onTutup: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [ketik, setKetik] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
  }, [buka]);

  const bolehLanjut = !menunggu && (!kataKunci || ketik === kataKunci);

  return (
    <dialog
      ref={ref}
      onClose={() => {
        setKetik("");
        onTutup();
      }}
      onCancel={(e) => {
        if (menunggu) e.preventDefault();
      }}
      onClick={(e) => {
        // Klik di latar (di luar kotak) menutup dialog.
        if (e.target === ref.current && !menunggu) ref.current.close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-gelap shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (bolehLanjut) onKonfirmasi();
        }}
        className="p-6"
      >
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-merah-lembut text-merah">
            <TriangleAlert className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold">{judul}</h2>
            <div className="mt-1 text-sm text-slate-600">{isi}</div>
          </div>
        </div>

        {kataKunci && (
          <label className="mt-5 block text-sm">
            <span className="font-semibold text-slate-700">
              Ketik <strong className="text-merah">{kataKunci}</strong> untuk melanjutkan
            </span>
            <input
              value={ketik}
              onChange={(e) => setKetik(e.target.value)}
              autoComplete="off"
              autoFocus
              disabled={menunggu}
              className={`${kelasInput} mt-1.5`}
            />
          </label>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            disabled={menunggu}
            autoFocus={!kataKunci}
            className="h-11 rounded-xl px-4 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!bolehLanjut}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-merah px-4 text-sm font-bold text-white hover:bg-merah-tua disabled:opacity-40"
          >
            {menunggu && <LoaderCircle className="size-4 animate-spin" />}
            {labelKonfirmasi}
          </button>
        </div>
      </form>
    </dialog>
  );
}
