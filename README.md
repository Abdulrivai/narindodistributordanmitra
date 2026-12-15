# Portal digiPOS

Satu website berisi dua aplikasi dengan database Google Sheets (Google Sheets API + Service Account):

| Halaman | Isi |
|---|---|
| `/` | Beranda, pintu masuk |
| `/mitra` | Formulir pendaftaran Mitra Outlet → tab **Pendaftar** → WhatsApp admin terbuka |
| `/katalog` | Katalog produk dari tab **Produk** + tombol "Pesan via WhatsApp" |
| `/admin` | Panel admin: ringkasan, pendaftar, produk, pengaturan |
| `/tes-sheets` | **Sementara**: menampilkan isi ketiga tab untuk cek koneksi (perlu login admin) |

## Setup

1. Google Cloud Console: aktifkan **Google Sheets API**, buat **Service Account**, unduh key **JSON**.
2. Bagikan spreadsheet ke email service account sebagai **Editor**.
3. Salin `.env.example` → `.env.local`, isi semua variabel (penjelasan ada di file itu).
4. `npm install && npm run dev`, lalu buka http://localhost:3000/tes-sheets (masuk admin dulu).

## Struktur Google Sheets (sudah ada, tidak diubah aplikasi)

Baris 1 = judul kolom. Kolom dicocokkan lewat judulnya; bila judul tidak ditemukan, dipakai posisi di bawah.

**Pengaturan**: `Kunci | Nilai | Keterangan`

| Kunci | Isi |
|---|---|
| `mitra_waNumber` | Nomor WA admin pendaftaran (format 62) |
| `mitra_adminName` | Nama admin / SBP / PIC |
| `mitra_clusterName` | Wilayah / cluster |
| `katalog_storeName` | Nama toko |
| `katalog_waNumber` | Nomor WA tujuan order (format 62) |
| `katalog_subtitle` | Slogan toko |

**Pendaftar** (A..J): `ID | Waktu Daftar | Nama Pemilik | Nama Konter | No Telkomsel/WA | Kategori Usaha | Alamat | Titik Lokasi | Produk Diminati | Catatan`

**Produk** (A..K): `ID | Kategori | Badge | Nama Produk | Kuota / Nominal | Harga | Harga Coret | Stok | Deskripsi | Visual | Gambar`

- Urutan baris = urutan tampil di katalog.
- Kategori: `Kartu Perdana` · `Voucher Fisik` · `Paket Data / Injeksi` · `by.U`
- Stok: `Tersedia` · `Terbatas` · `Habis`
- Visual: `sim-lite` · `sim-simpati` · `sim-cantik` · `byu-sim` · `voucher-red` · `voucher-gold` · `digipos-data` · `digipos-pulsa`
- Gambar: kosong (pakai ilustrasi bawaan) atau link `https://`
- Baris tanpa Nama Produk atau Harga diabaikan. Baris tanpa ID tetap tampil, dan mendapat ID saat pertama kali diubah dari admin.

## Aturan baca/tulis

- Baca: `valueRenderOption=UNFORMATTED_VALUE`. Tulis: `valueInputOption=RAW`
  (0 di depan nomor HP tetap ada; isian berawalan `=` tidak menjadi rumus).
- Setiap perubahan dari admin membaca data **terbaru** dari Sheets dulu, karena sheet juga bisa diedit langsung.
- Hapus baris memakai `batchUpdate` → `deleteDimension`.
- Halaman publik: Pengaturan & Produk di-cache 60 detik (tag `pengaturan`, `produk`).
  Simpan dari admin → `revalidateTag` → langsung tampil. Edit manual di Sheets → tampil ≤ 60 detik.
- Bila Sheets gagal dibaca, halaman publik menampilkan pesan ramah / nilai cadangan, bukan error 500.

## Struktur kode

```
src/
├─ lib/sheets.ts            koneksi Google Sheets (server-only)
├─ lib/data/pengaturan.ts   getMitraConfig, getKatalogConfig, saveSettings, listPengaturan
├─ lib/data/pendaftar.ts    addPendaftar, listPendaftar, deletePendaftar, clearPendaftar
├─ lib/data/produk.ts       listProduk, getKatalogProduk, createProduk, updateProduk, deleteProduk, moveProduk
├─ lib/server/auth.ts       sesi admin, pembatas percobaan
├─ app/(publik)/            beranda, /mitra, /katalog
├─ app/admin/               login, panel, actions.ts (Server Actions)
├─ app/api/mitra/route.ts   POST pendaftaran
├─ app/tes-sheets/          halaman cek koneksi (sementara)
└─ proxy.ts                 penjaga /admin dan /tes-sheets
```

## Keamanan

- Kredensial Google hanya di `lib/sheets.ts` + `lib/data/*` (`import "server-only"`). Tidak ada `NEXT_PUBLIC_`.
- `/admin` & `/tes-sheets` dijaga `proxy.ts` **dan** pemeriksaan sesi di setiap halaman/Server Action.
- Login dibatasi 5 percobaan / 15 menit per IP; pendaftaran 5 kiriman / 10 menit per IP + honeypot anti-bot.
