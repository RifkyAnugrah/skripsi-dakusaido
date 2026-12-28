"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { ke: "/", nama: "Beranda", cocok: (p: string) => p === "/" },
  { ke: "/progres", nama: "Progres", cocok: (p: string) => p.startsWith("/progres") },
  { ke: "/alur", nama: "Alur", cocok: (p: string) => p.startsWith("/alur") },
  { ke: "/isi", nama: "Lembar", cocok: (p: string) => p.startsWith("/isi") },
  { ke: "/pesan", nama: "Pesan", cocok: (p: string) => p.startsWith("/pesan") },
  { ke: "/berkas", nama: "Berkas", cocok: (p: string) => p.startsWith("/berkas") },
];

export function Menu() {
  const jalur = usePathname();
  return (
    <nav aria-label="Menu utama" className="border-b border-garis bg-kartu">
      <ul className="mx-auto flex max-w-6xl justify-center gap-0.5 px-1 py-2 sm:gap-2">
        {MENU.map((m) => {
          const aktif = m.cocok(jalur);
          return (
            <li key={m.ke}>
              <Link
                href={m.ke}
                aria-current={aktif ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-lg px-1 text-xs font-semibold min-[22.5rem]:text-sm min-[25rem]:px-2 whitespace-nowrap transition-colors focus-visible:outline-3 focus-visible:outline-oranye-tua sm:px-4 sm:text-base ${
                  aktif ? "bg-utama text-atas-utama" : "text-redup hover:bg-latar hover:text-tinta"
                }`}
              >
                {m.nama}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
