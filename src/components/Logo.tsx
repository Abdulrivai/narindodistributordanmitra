import Image from "next/image";
import logoHitam from "../../public/logonarindotexthitam.png";
import logoPutih from "../../public/logonarindotextputih.png";

/**
 * Logo Narindo.
 * - Default (teks hitam): latar terang, mis. navbar, header admin, halaman login.
 * - `terang` (teks putih): latar gelap, mis. footer.
 */
export function Logo({ terang = false }: { terang?: boolean }) {
  return (
    <Image
      src={terang ? logoPutih : logoHitam}
      alt="Narindo Solusi Telekomunikasi"
      // Navbar terlihat langsung saat halaman dibuka; footer di bawah, cukup dimuat belakangan.
      preload={!terang}
      sizes="200px"
      className="h-12 w-auto sm:h-14"
    />
  );
}
