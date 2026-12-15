import { Suspense } from "react";
import { Header } from "@/components/publik/Header";
import { Footer } from "@/components/publik/Footer";
import { TombolWhatsApp } from "@/components/publik/TombolWhatsApp";

export default function LayoutPublik({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <Suspense fallback={null}>
        <TombolWhatsApp />
      </Suspense>
    </>
  );
}
