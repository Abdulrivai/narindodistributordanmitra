"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { muatUlangData } from "@/app/admin/actions";
import type { HasilAksi } from "@/lib/tipe";

export function TombolMuatUlang() {
  const [menunggu, mulai] = useTransition();
  const [hasil, setHasil] = useState<HasilAksi | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={menunggu}
        onClick={() =>
          mulai(async () => {
            setHasil(null);
            setHasil(await muatUlangData());
          })
        }
        className="flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-gelap ring-1 ring-slate-300 transition hover:bg-slate-50 disabled:opacity-70"
      >
        {menunggu ? <LoaderCircle className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
        Muat Ulang Data dari Sheets
      </button>
      {hasil && (
        <p role="status" className={`text-sm font-medium ${hasil.ok ? "text-emerald-700" : "text-merah"}`}>
          {hasil.pesan}
        </p>
      )}
    </div>
  );
}
