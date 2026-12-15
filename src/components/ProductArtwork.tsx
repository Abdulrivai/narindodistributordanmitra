import Image, { type StaticImageData } from "next/image";
import { Smartphone, Zap } from "lucide-react";
import { visualUntuk, type Visual } from "@/lib/konstanta";
import gambarByu from "../../public/byu.png";
import gambarSimpati from "../../public/simpati-transparan.png";
import gambarTelkomsel from "../../public/perdanatelkomsel-transparan.png";
import gambarVoucher from "../../public/voucher.png";
import gambarNomorCantik from "../../public/perdananomorcantik.png";

/**
 * Ilustrasi bawaan produk (dipakai bila kolom Gambar kosong / gagal dimuat).
 * Gradien + bentuk kartu/voucher + teks Kuota / Nominal.
 * by.U, SIMPATI, perdana Telkomsel, Nomor Cantik, dan voucher memakai gambar kemasan dari folder public.
 */
export function ProductArtwork({
  kategori,
  visual,
  kuota,
  kecil = false,
  className = "",
}: {
  kategori: string;
  visual: string;
  kuota: string;
  /** Versi mini (thumbnail di admin): tanpa teks. */
  kecil?: boolean;
  className?: string;
}) {
  const v = visualUntuk(kategori, visual);
  const gaya = GAYA[v];
  return (
    <div
      aria-hidden="true"
      className={`relative isolate overflow-hidden ${gaya.latar} ${className}`}
    >
      {/* Pola halus di latar (by.U punya hiasan sendiri) */}
      {!gaya.tanpaPola && (
        <>
          <div className="absolute -right-10 -top-10 -z-10 size-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 -left-8 -z-10 size-44 rounded-full bg-black/10" />
        </>
      )}
      {kecil ? <div className="absolute inset-0 grid place-items-center">{gaya.mini}</div> : gaya.isi(kuota)}
    </div>
  );
}

/* --------------------------------- Bentuk --------------------------------- */

function Elektrik({ ikon, kuota }: { ikon: React.ReactNode; kuota: string }) {
  return (
    <div className="absolute inset-0 flex items-center gap-4 p-5">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-amber-300 ring-1 ring-white/25 backdrop-blur">
        {ikon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-widest text-violet-200">digiPOS Elektrik</p>
        {kuota && <p className="mt-1 line-clamp-2 font-display text-2xl font-extrabold leading-tight text-white">{kuota}</p>}
      </div>
    </div>
  );
}

/* --------------------------------- Gaya ----------------------------------- */

/** Satu latar per kategori, supaya semua kartu dalam satu kategori seragam. */
const LATAR_PERDANA = "bg-gradient-to-br from-[#4a000d] via-[#7a0016] to-[#b8001c]";
const LATAR_VOUCHER = "bg-gradient-to-br from-white via-[#fff1f3] to-[#ffd9df]";


const GAYA: Record<
  Visual,
  { latar: string; isi: (kuota: string) => React.ReactNode; mini: React.ReactNode; tanpaPola?: boolean }
> = {
  "sim-lite": {
    // Satu kategori (Kartu Perdana) = satu latar marun yang sama.
    latar: LATAR_PERDANA,
    tanpaPola: true,
    isi: (k) => <KartuTelkomsel kuota={k} />,
    mini: <Image src={gambarTelkomsel} alt="" sizes="64px" className="size-full object-contain p-0.5" />,
  },
  "sim-simpati": {
    latar: LATAR_PERDANA,
    tanpaPola: true,
    isi: (k) => <KartuSimpati kuota={k} />,
    mini: <Image src={gambarSimpati} alt="" sizes="64px" className="size-[120%] max-w-none object-contain" />,
  },
  "sim-cantik": {
    latar: LATAR_PERDANA,
    tanpaPola: true,
    isi: (k) => <KartuNomorCantik kuota={k} />,
    mini: <Image src={gambarNomorCantik} alt="" sizes="64px" className="size-[140%] max-w-none object-contain" />,
  },
  "byu-sim": {
    // Biru khas by.U #4DCFF6, sedikit lebih tua di kiri bawah supaya teks putih tetap terbaca.
    latar: "bg-gradient-to-tr from-[#1FA6DC] via-[#3FC3EE] to-[#4DCFF6]",
    tanpaPola: true,
    isi: (k) => <KartuByu kuota={k} />,
    mini: (
      <Image src={gambarByu} alt="" sizes="64px" className="size-[115%] max-w-none object-contain" />
    ),
  },
  "voucher-red": {
    // voucher.png berlatar putih, jadi dibaurkan (mix-blend-multiply) di latar terang.
    latar: LATAR_VOUCHER,
    tanpaPola: true,
    isi: (k) => <KartuVoucher kuota={k} />,
    mini: <MiniFotoVoucher />,
  },
  "voucher-gold": {
    latar: LATAR_VOUCHER,
    tanpaPola: true,
    isi: (k) => <KartuVoucher kuota={k} />,
    mini: <MiniFotoVoucher />,
  },
  "digipos-data": {
    latar: "bg-gradient-to-br from-[#1e1b4b] via-[#3b0764] to-[#6d28d9]",
    isi: (k) => <Elektrik ikon={<Zap className="size-7" fill="currentColor" />} kuota={k} />,
    mini: <Zap className="size-5 text-amber-300" fill="currentColor" />,
  },
  "digipos-pulsa": {
    latar: "bg-gradient-to-br from-[#1e1b4b] via-[#3b0764] to-[#6d28d9]",
    isi: (k) => <Elektrik ikon={<Smartphone className="size-7" />} kuota={k} />,
    mini: <Smartphone className="size-5 text-amber-300" />,
  },
};

/* ------------------------- Kartu dengan foto kemasan ------------------------- */

/** Tata letak bersama: judul + label kuota di kiri, foto kemasan di kanan, hiasan di latar. */
function KartuKemasan({
  gambar,
  judul,
  kuota,
  kelasJudul,
  kelasKuota,
  bayanganGambar,
  posisiGambar = "-bottom-[3%] -right-[3%]",
  putarGambar = "rotate-[4deg]",
  lebarTeks = "w-[52%]",
  lebarGambar = "max-w-[52%]",
  subjudul,
  terang = false,
  hiasan,
}: {
  gambar: StaticImageData;
  judul: string;
  kuota: string;
  kelasJudul: string;
  kelasKuota: string;
  bayanganGambar: string;
  /** Posisi foto kemasan (kelas Tailwind). */
  posisiGambar?: string;
  putarGambar?: string;
  /** Lebar kolom teks kiri dan batas lebar foto (kelas Tailwind). */
  lebarTeks?: string;
  lebarGambar?: string;
  /** Teks kecil di bawah judul (opsional). */
  subjudul?: string;
  /** Latar terang: judul gelap dan label kuota merah. */
  terang?: boolean;
  hiasan: React.ReactNode;
}) {
  return (
    <>
      {hiasan}
      <div className={`absolute inset-y-0 left-0 z-10 flex flex-col justify-center gap-2 pl-5 pt-6 ${lebarTeks}`}>
        <p className={`font-display font-black leading-none tracking-tight ${terang ? "text-gelap" : "text-white"} ${kelasJudul}`}>{judul}</p>
        {subjudul && <p className={`text-[11px] font-bold uppercase tracking-widest ${terang ? "text-merah" : "text-white/80"}`}>{subjudul}</p>}
        {kuota && (
          <p
            className={`w-fit max-w-full rounded-xl px-2.5 py-1 font-display text-sm font-extrabold leading-tight shadow-md sm:text-base ${terang ? "bg-merah text-white shadow-merah/30" : "bg-white"} ${kelasKuota}`}
          >
            {kuota}
          </p>
        )}
      </div>
      <Image
        src={gambar}
        alt=""
        sizes="(max-width: 640px) 55vw, 220px"
        className={`absolute h-[90%] w-auto object-contain ${lebarGambar} ${putarGambar} ${posisiGambar} ${bayanganGambar}`}
      />
    </>
  );
}

function KartuByu({ kuota }: { kuota: string }) {
  return (
    <KartuKemasan
      gambar={gambarByu}
      judul="by.U"
      kuota={kuota}
      kelasJudul="text-5xl drop-shadow-[0_2px_6px_rgba(0,90,140,0.35)]"
      kelasKuota="text-[#0B6E99]"
      bayanganGambar="drop-shadow-[0_10px_18px_rgba(0,60,100,0.35)]"
      hiasan={
        <>
          {/* Cincin putih (pola kemasan) + sapuan hijau limau & oranye (pola amplop) */}
          <div className="absolute -left-16 top-1/2 -z-10 size-72 -translate-y-1/2 rounded-full border-[10px] border-white/15" />
          <div className="absolute -left-4 top-1/2 -z-10 size-44 -translate-y-1/2 rounded-full border-[6px] border-dashed border-white/20" />
          <div className="absolute -right-12 -top-20 -z-10 h-40 w-72 rotate-[-12deg] rounded-[50%] border-t-[10px] border-[#B6D43A]/90" />
          <div className="absolute -bottom-24 right-8 -z-10 h-40 w-64 rotate-[8deg] rounded-[50%] border-b-[12px] border-[#FF8A1F]/90" />
          <div className="absolute bottom-3 left-1/3 -z-10 size-2.5 rounded-full bg-white/60" />
          <div className="absolute right-1/3 top-5 -z-10 size-1.5 rounded-full bg-white/70" />
        </>
      }
    />
  );
}

function KartuSimpati({ kuota }: { kuota: string }) {
  return (
    <KartuKemasan
      gambar={gambarSimpati}
      judul="SIMPATI"
      kuota={kuota}
      kelasJudul="text-4xl italic drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
      kelasKuota="text-merah"
      bayanganGambar="drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
      posisiGambar="bottom-[2%] right-[4%]"
      hiasan={
        <>
          {/* Pendaran merah di belakang kemasan + garis cahaya diagonal */}
          <div className="absolute -right-10 top-1/2 -z-10 size-64 -translate-y-1/2 rounded-full bg-[#ff2d4f]/45 blur-2xl" />
          <div className="absolute -left-20 -top-24 -z-10 size-64 rounded-full border-[12px] border-white/10" />
          <div className="absolute -bottom-10 left-6 -z-10 h-24 w-[140%] -rotate-[8deg] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="absolute left-[38%] top-6 -z-10 size-1.5 rounded-full bg-white/60" />
          <div className="absolute bottom-6 left-1/4 -z-10 size-2 rounded-full bg-white/40" />
        </>
      }
    />
  );
}

function KartuTelkomsel({ kuota }: { kuota: string }) {
  return (
    <KartuKemasan
      gambar={gambarTelkomsel}
      judul="Telkomsel"
      subjudul="Kartu Perdana"
      kuota={kuota}
      kelasJudul="text-[1.7rem] drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
      kelasKuota="text-merah"
      bayanganGambar="drop-shadow-[0_12px_22px_rgba(0,0,0,0.5)]"
      posisiGambar="bottom-[5%] right-[3%]"
      putarGambar="rotate-0"
      hiasan={
        <>
          {/* Pendaran merah & biru muda (warna daun di gambar) + garis lengkung tipis */}
          <div className="absolute -left-16 -top-16 -z-10 size-56 rounded-full bg-merah/35 blur-3xl" />
          <div className="absolute -bottom-10 right-10 -z-10 size-48 rounded-full bg-[#1fb3e5]/30 blur-2xl" />
          <div className="absolute -bottom-28 -left-10 -z-10 size-72 rounded-full border-[10px] border-white/10" />
          <div className="absolute left-[40%] top-6 -z-10 size-1.5 rounded-full bg-white/60" />
          <div className="absolute bottom-7 left-6 -z-10 size-2 rounded-full bg-[#F7A21B]/80" />
        </>
      }
    />
  );
}

function MiniFotoVoucher() {
  return (
    <div className="grid size-full place-items-center bg-white">
      <Image src={gambarVoucher} alt="" sizes="64px" className="size-[125%] max-w-none object-contain mix-blend-multiply" />
    </div>
  );
}

function KartuVoucher({ kuota }: { kuota: string }) {
  return (
    <KartuKemasan
      gambar={gambarVoucher}
      judul="Voucher"
      subjudul="Fisik Telkomsel"
      kuota={kuota}
      terang
      kelasJudul="text-4xl"
      kelasKuota=""
      bayanganGambar="mix-blend-multiply"
      posisiGambar="-bottom-[4%] -right-[2%]"
      putarGambar="rotate-0"
      hiasan={
        <>
          {/* Pendaran merah lembut + cincin tipis, senada dengan warna voucher */}
          <div className="absolute -right-10 top-1/2 -z-10 size-56 -translate-y-1/2 rounded-full bg-merah/15 blur-2xl" />
          <div className="absolute -bottom-24 -left-16 -z-10 size-64 rounded-full border-[10px] border-merah/10" />
          <div className="absolute left-[42%] top-7 -z-10 size-1.5 rounded-full bg-merah/40" />
          <div className="absolute bottom-6 left-6 -z-10 size-2 rounded-full bg-amber-400/70" />
        </>
      }
    />
  );
}

function KartuNomorCantik({ kuota }: { kuota: string }) {
  return (
    <KartuKemasan
      gambar={gambarNomorCantik}
      judul="Nomor Cantik"
      subjudul="Kartu Perdana"
      kuota={kuota}
      lebarTeks="w-[42%]"
      lebarGambar="max-w-[64%]"
      kelasJudul="text-3xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
      kelasKuota="text-merah"
      bayanganGambar="drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
      posisiGambar="bottom-[4%] -right-[4%]"
      putarGambar="rotate-[-4deg] scale-[1.12] origin-right"
      hiasan={
        <>
          {/* Pendaran merah + kilau emas tipis (senada tulisan 260GB di kemasan) */}
          <div className="absolute -right-10 top-1/2 -z-10 size-64 -translate-y-1/2 rounded-full bg-[#ff2d4f]/40 blur-2xl" />
          <div className="absolute -left-20 -top-24 -z-10 size-64 rounded-full border-[12px] border-white/10" />
          <div className="absolute left-[40%] top-6 -z-10 size-1.5 rounded-full bg-amber-300/80" />
          <div className="absolute bottom-6 left-1/4 -z-10 size-2 rounded-full bg-white/40" />
        </>
      }
    />
  );
}
