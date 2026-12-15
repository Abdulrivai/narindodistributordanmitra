import "server-only";
import { google, type sheets_v4 } from "googleapis";

/**
 * Lapisan koneksi Google Sheets (Service Account).
 *
 * - Kredensial dibaca dari env dan hanya ada di server. File ini ditandai "server-only",
 *   jadi build gagal bila terimpor dari Client Component.
 * - Baca: valueRenderOption=UNFORMATTED_VALUE (angka tetap angka).
 * - Tulis: valueInputOption=RAW (0 di depan nomor HP tetap ada, "=" tidak jadi rumus).
 * - Kolom dipetakan lewat judul di baris 1, jadi struktur sheet yang sudah ada tidak diubah.
 */

export const TAB = {
  pengaturan: "Pengaturan",
  pendaftar: "Pendaftar",
  produk: "Produk",
} as const;
export type NamaTab = (typeof TAB)[keyof typeof TAB];

export type Sel = string | number | boolean;

/** Satu baris data. `nomor` = nomor baris di sheet (baris 1 = judul, data mulai baris 2). */
export type BarisSheet = { nomor: number; sel: Sel[] };

export type IsiTab = {
  judul: string[];
  baris: BarisSheet[];
  /** Nomor baris terakhir yang berisi apa pun (termasuk judul). */
  barisTerakhir: number;
};

/* ------------------------------- Konfigurasi ------------------------------- */

export function sheetsSudahDiatur(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY,
  );
}

function bersihkanNilai(v: string | undefined) {
  const s = v?.trim();
  if (!s) return s;
  const kutip = s.match(/^(["'])([\s\S]*)\1$/);
  return (kutip ? kutip[2] : s).trim();
}

let klienCache: sheets_v4.Sheets | null = null;

function klien() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const email = bersihkanNilai(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL);
  // Toleran terhadap cara tempel di dashboard hosting: kutip ikut tersimpan,
  // "\n" tertulis sebagai teks, atau baris baru Windows (\r\n).
  const key = bersihkanNilai(process.env.GOOGLE_PRIVATE_KEY)
    ?.replace(/\\r/g, "")
    .replace(/\\n/g, "\n")
    .replace(/\r/g, "");
  if (!spreadsheetId || !email || !key) {
    throw new GalatSheets(
      "Google Sheets belum dikonfigurasi. Isi GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, dan GOOGLE_PRIVATE_KEY di .env.local.",
    );
  }
  if (!klienCache) {
    const auth = new google.auth.JWT({
      email,
      key,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    klienCache = google.sheets({ version: "v4", auth });
  }
  return { api: klienCache, spreadsheetId };
}

/* --------------------------------- Galat ---------------------------------- */

export class GalatSheets extends Error {
  constructor(pesan: string) {
    super(pesan);
    this.name = "GalatSheets";
  }
}

function terjemahkanGalat(e: unknown, tab?: string): GalatSheets {
  if (e instanceof GalatSheets) return e;
  const err = e as { code?: number | string; status?: number; message?: string };
  const status = Number(err?.status ?? err?.code);
  const pesan = err?.message ?? String(e);
  if (tab && /Unable to parse range/i.test(pesan)) {
    return new GalatSheets(`Tab "${tab}" tidak ditemukan di spreadsheet. Periksa nama tab.`);
  }
  if (status === 403) {
    return new GalatSheets(
      "Service account tidak punya akses. Bagikan spreadsheet ke email service account sebagai Editor.",
    );
  }
  if (status === 404) return new GalatSheets("Spreadsheet tidak ditemukan. Periksa GOOGLE_SHEET_ID.");
  if (/invalid_grant|DECODER|PEM|private key/i.test(pesan)) {
    return new GalatSheets("Kredensial service account tidak valid. Periksa GOOGLE_PRIVATE_KEY dan email.");
  }
  return new GalatSheets(`Gagal mengakses Google Sheets: ${pesan}`);
}

/* --------------------------------- Utilitas -------------------------------- */

const normal = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

function selKosong(v: unknown) {
  return v === null || v === undefined || (typeof v === "string" && v.trim() === "");
}

/** Huruf kolom dari indeks 0-based: 0 → A, 26 → AA. */
export function hurufKolom(i: number): string {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  }
  return s;
}

/**
 * Cari indeks kolom berdasarkan judul (tidak peka huruf besar/kecil & spasi).
 * Bila judul tidak ditemukan, pakai posisi cadangan sesuai struktur yang disepakati.
 */
export function indeksKolom(judul: string[], label: string, cadangan: number): number {
  const i = judul.findIndex((j) => normal(j) === normal(label));
  return i >= 0 ? i : cadangan;
}

export function teks(v: Sel | undefined): string {
  if (v === undefined || v === null) return "";
  return String(v).trim();
}

/** Baca angka: 25000, "25000", "25.000", "Rp 25.000" → 25000. Kosong/tidak valid → null. */
export function angka(v: Sel | undefined): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = teks(v).replace(/[^\d,-]/g, "").replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/* ----------------------------------- Baca ---------------------------------- */

/** Baca seluruh tab. Baris kosong diabaikan, tetapi nomor baris aslinya tetap dicatat. */
export async function bacaTab(tab: NamaTab): Promise<IsiTab> {
  const { api, spreadsheetId } = klien();
  try {
    const res = await api.spreadsheets.values.get({
      spreadsheetId,
      range: `'${tab}'`,
      valueRenderOption: "UNFORMATTED_VALUE",
      dateTimeRenderOption: "FORMATTED_STRING",
    });
    const rows = (res.data.values ?? []) as Sel[][];
    const judul = (rows[0] ?? []).map((v) => teks(v));
    const baris: BarisSheet[] = [];
    rows.slice(1).forEach((sel, i) => {
      if (sel.some((v) => !selKosong(v))) baris.push({ nomor: i + 2, sel });
    });
    return { judul, baris, barisTerakhir: rows.length };
  } catch (e) {
    throw terjemahkanGalat(e, tab);
  }
}

/* ---------------------------------- Tulis ---------------------------------- */

/** Tambah satu baris di bawah data terakhir. `nilai` berurutan sesuai kolom A, B, C, … */
export async function tambahBaris(tab: NamaTab, nilai: Sel[]): Promise<void> {
  const { api, spreadsheetId } = klien();
  try {
    await api.spreadsheets.values.append({
      spreadsheetId,
      range: `'${tab}'!A1`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [nilai] },
    });
  } catch (e) {
    throw terjemahkanGalat(e, tab);
  }
}

/** Tulis beberapa rentang sekaligus, mis. [{ range: "B5", nilai: [[...]] }]. */
export async function tulisRentang(tab: NamaTab, data: { range: string; nilai: Sel[][] }[]): Promise<void> {
  if (data.length === 0) return;
  const { api, spreadsheetId } = klien();
  try {
    await api.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: "RAW",
        data: data.map((d) => ({ range: `'${tab}'!${d.range}`, values: d.nilai })),
      },
    });
  } catch (e) {
    throw terjemahkanGalat(e, tab);
  }
}

/** Tulis ulang satu baris penuh mulai kolom A. */
export async function tulisBaris(tab: NamaTab, nomor: number, nilai: Sel[]): Promise<void> {
  await tulisRentang(tab, [{ range: `A${nomor}`, nilai: [nilai] }]);
}

const idLembarCache = new Map<string, number>();

async function idLembar(tab: NamaTab): Promise<number> {
  const tersimpan = idLembarCache.get(tab);
  if (tersimpan !== undefined) return tersimpan;
  const { api, spreadsheetId } = klien();
  const res = await api.spreadsheets.get({ spreadsheetId, fields: "sheets.properties(sheetId,title)" });
  for (const s of res.data.sheets ?? []) {
    if (s.properties?.title && s.properties.sheetId != null) {
      idLembarCache.set(s.properties.title, s.properties.sheetId);
    }
  }
  const id = idLembarCache.get(tab);
  if (id === undefined) throw new GalatSheets(`Tab "${tab}" tidak ditemukan di spreadsheet.`);
  return id;
}

/**
 * Hapus baris (nomor baris sheet, 1-based) memakai batchUpdate deleteDimension.
 * Baris berurutan digabung jadi satu rentang dan dihapus dari bawah ke atas
 * supaya nomor baris lain tidak bergeser.
 */
export async function hapusBaris(tab: NamaTab, nomor: number[]): Promise<void> {
  const unik = [...new Set(nomor)].filter((n) => n >= 2).sort((a, b) => b - a);
  if (unik.length === 0) return;

  const rentang: { awal: number; akhir: number }[] = [];
  for (const n of unik) {
    const terakhir = rentang.at(-1);
    if (terakhir && terakhir.awal === n + 1) terakhir.awal = n;
    else rentang.push({ awal: n, akhir: n });
  }

  const { api, spreadsheetId } = klien();
  try {
    const sheetId = await idLembar(tab);
    await api.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: rentang.map((r) => ({
          deleteDimension: {
            range: { sheetId, dimension: "ROWS", startIndex: r.awal - 1, endIndex: r.akhir },
          },
        })),
      },
    });
  } catch (e) {
    throw terjemahkanGalat(e, tab);
  }
}
