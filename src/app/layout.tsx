import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense, type ReactNode } from "react";
import { IsiMenu, Menu } from "@/components/menu";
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
  // Alamat lengkap untuk gambar pratinjau tautan; WhatsApp tidak menerima alamat relatif.
  metadataBase: new URL("https://skripsi-dakusaido.vercel.app"),
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Skripsi Dakusaido",
    title: "Skripsi Dakusaido",
    description: "Dari cari judul sampai ambil ijazah",
  },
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
        {/* Cadangannya menu yang sama, supaya sudah tampil sejak halaman dikirim. */}
        <Suspense fallback={<IsiMenu jalur="" />}>
          <Menu />
        </Suspense>
        <WarnaBilah />
        <Sinkronisasi />
        {children}
      </body>
    </html>
  );
}
