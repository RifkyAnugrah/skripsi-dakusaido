import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense, type ReactNode } from "react";
import { Menu } from "@/components/menu";
import { WarnaBilah } from "@/components/pilih-tema";
import { Sinkronisasi } from "@/components/sinkronisasi";
import { SkripTema } from "@/components/skrip-tema";
import { WARNA_KEPALA } from "@/lib/tema";
import "./globals.css";

const geist = localFont({
  src: "./fonts/geist.woff2",
  variable: "--font-geist",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Skripsi Dakusaido",
  description:
    "Isi data sekali, lalu unduh lembar konsultasi, pengesahan, dan rekap saran skripsi JTIK UNM dalam PDF siap cetak.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: WARNA_KEPALA.terang },
    { media: "(prefers-color-scheme: dark)", color: WARNA_KEPALA.gelap },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${geist.variable} scroll-pt-16 antialiased`} suppressHydrationWarning>
      <head>
        <SkripTema />
      </head>
      <body className="font-sans">
        <Suspense fallback={<div className="menu-bawah menu-samping" />}>
          <Menu />
        </Suspense>
        <WarnaBilah />
        <Sinkronisasi />
        {children}
      </body>
    </html>
  );
}
