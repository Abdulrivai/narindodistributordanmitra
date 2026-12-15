"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export function TombolWhatsAppKlien({ urlMitra, urlKatalog }: { urlMitra: string | null; urlKatalog: string | null }) {
  const pathname = usePathname();
  const url = pathname.startsWith("/katalog") ? urlKatalog : urlMitra;
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat admin lewat WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-wa p-4 text-white shadow-lg shadow-wa/40 transition hover:bg-wa-tua focus-visible:outline-4 focus-visible:outline-wa/40 sm:bottom-6 sm:right-6"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-wa opacity-30 motion-reduce:hidden" />
      <MessageCircle className="size-6" strokeWidth={2.4} />
      <span className="hidden pr-1 text-sm font-bold sm:inline">Chat Admin</span>
    </a>
  );
}
