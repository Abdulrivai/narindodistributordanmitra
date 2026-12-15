import { NextResponse, type NextRequest } from "next/server";
import { NAMA_COOKIE, verifikasiToken } from "@/lib/sesi";

/**
 * Lapis pertama perlindungan /admin, /api/admin dan /tes-sheets. Setiap halaman, Server Action
 * dan Route Handler admin tetap memeriksa sesi lagi di server, jadi keamanan tidak bergantung
 * pada file ini saja.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const masuk = await verifikasiToken(request.cookies.get(NAMA_COOKIE)?.value);

  if (pathname === "/admin/login") {
    return masuk ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  }
  if (!masuk) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ ok: false, pesan: "Belum login sebagai admin." }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/tes-sheets"],
};
