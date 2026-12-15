import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Halaman beranda dihapus: alamat utama langsung ke katalog.
  async redirects() {
    return [{ source: "/", destination: "/katalog", permanent: false }];
  },
  // googleapis besar dan hanya dipakai di server: muat dari node_modules, jangan di-bundle.
  serverExternalPackages: ["googleapis"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
