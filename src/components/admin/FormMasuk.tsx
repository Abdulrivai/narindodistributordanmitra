"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LoaderCircle, Lock } from "lucide-react";
import { masuk } from "@/app/admin/actions";
import { kelasInput } from "@/components/ui/Field";

export function FormMasuk() {
  const [hasil, aksi, menunggu] = useActionState(masuk, null);
  const [lihat, setLihat] = useState(false);

  return (
    <form action={aksi} className="mt-6 space-y-4">
      {hasil && !hasil.ok && (
        <p role="alert" className="rounded-xl bg-merah-lembut px-4 py-3 text-sm font-medium text-merah">
          {hasil.pesan}
        </p>
      )}
      <div>
        <label htmlFor="sandi" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Sandi
        </label>
        <div className="relative">
          <input
            id="sandi"
            name="sandi"
            type={lihat ? "text" : "password"}
            autoComplete="current-password"
            required
            autoFocus
            className={`${kelasInput} pr-12`}
          />
          <button
            type="button"
            onClick={() => setLihat((v) => !v)}
            className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:text-gelap"
            aria-label={lihat ? "Sembunyikan sandi" : "Tampilkan sandi"}
          >
            {lihat ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
      </div>
      <button
        type="submit"
        disabled={menunggu}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-merah font-bold text-white transition hover:bg-merah-tua disabled:opacity-70"
      >
        {menunggu ? <LoaderCircle className="size-5 animate-spin" /> : <Lock className="size-4" />}
        Masuk
      </button>
    </form>
  );
}
