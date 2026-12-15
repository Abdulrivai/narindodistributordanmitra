export const kelasInput =
  "w-full rounded-xl border-0 bg-white px-4 py-3 text-base text-gelap shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-merah aria-[invalid=true]:ring-merah/60 disabled:bg-slate-100";

export function Field({
  label,
  nama,
  galat,
  bantuan,
  opsional = false,
  children,
}: {
  label: string;
  nama: string;
  galat?: string;
  bantuan?: string;
  opsional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={nama} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label} {opsional && <span className="font-normal text-slate-400">(opsional)</span>}
      </label>
      {children}
      {galat ? (
        <p id={`${nama}-galat`} className="mt-1.5 text-sm text-merah">
          {galat}
        </p>
      ) : bantuan ? (
        <p className="mt-1.5 text-xs text-slate-500">{bantuan}</p>
      ) : null}
    </div>
  );
}
