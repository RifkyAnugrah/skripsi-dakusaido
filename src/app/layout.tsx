import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense, type ReactNode } from "react";
import { Menu } from "@/components/menu";
import { SkripTema } from "@/components/skrip-tema";
import { WARNA_KEPALA } from "@/lib/tema";
import "./globals.css";

const archivo = localFont({
  src: "./fonts/archivo.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = {
  title: "Berkas Skripsi JTIK",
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
    <html lang="id" className={`${archivo.variable} scroll-pt-16 antialiased`} suppressHydrationWarning>
      <head>
        <SkripTema />
      </head>
      <body className="font-sans">
        <Suspense fallback={<div className="h-15 border-b border-garis bg-kartu" />}>
          <Menu />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
