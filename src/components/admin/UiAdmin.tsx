import { TriangleAlert } from "lucide-react";

export function JudulHalaman({ judul, sub, aksi }: { judul: string; sub?: string; aksi?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{judul}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {aksi}
    </div>
  );
}

export function KotakGalat({ pesan }: { pesan: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-5 text-sm text-amber-900 ring-1 ring-amber-200">
      <TriangleAlert className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-semibold">Data belum bisa dimuat</p>
        <p className="mt-1">{pesan}</p>
      </div>
    </div>
  );
}

export function Kerangka({ baris = 4 }: { baris?: number }) {
  return (
    <div className="animate-pulse space-y-3" aria-label="Memuat">
      {Array.from({ length: baris }, (_, i) => (
        <div key={i} className="h-20 rounded-2xl bg-slate-200/70" />
      ))}
    </div>
  );
}

export function pesanDari(e: unknown): string {
  return e instanceof Error ? e.message : "Terjadi kesalahan.";
}
