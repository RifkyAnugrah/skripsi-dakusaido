"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IkonMenuUtama, type IkonMenu } from "./ikon-peta";
import { LogoKecil } from "./logo";
import { PilihTema } from "./pilih-tema";

const MENU: { ke: string; nama: string; ikon: IkonMenu }[] = [
  { ke: "/alur", nama: "Peta", ikon: "peta" },
  { ke: "/progres", nama: "Progres", ikon: "progres" },
  { ke: "/isi", nama: "Lembar", ikon: "lembar" },
  { ke: "/pesan", nama: "Pesan", ikon: "pesan" },
  { ke: "/berkas", nama: "Berkas", ikon: "map" },
];

const fokus = "focus-visible:outline-3 focus-visible:outline-fokus";

/** Kepala semua halaman. Di HP menunya di bawah layar, kecuali di /isi yang bagian bawahnya berisi tombol PDF. */
export function Menu() {
  const jalur = usePathname();
  const diIsi = jalur.startsWith("/isi");
  const aktif = (ke: string) => (jalur.startsWith(ke) ? ("page" as const) : undefined);

  const menuAtas = (className: string) => (
    <nav aria-label="Menu utama" className={className}>
      <ul className="flex justify-center gap-0.5 sm:gap-1.5">
        {MENU.map((m) => (
          <li key={m.ke}>
            <Link
              href={m.ke}
              aria-current={aktif(m.ke)}
              className={`flex min-h-11 items-center gap-2 rounded-xl border-[2.5px] border-transparent px-1 text-[0.8125rem] min-[22.5rem]:px-2 min-[22.5rem]:text-sm font-bold whitespace-nowrap hover:bg-latar aria-[current]:border-tepi aria-[current]:bg-biru aria-[current]:text-arang lg:px-3 lg:text-base ${fokus}`}
            >
              <span className="hidden lg:flex">
                <IkonMenuUtama nama={m.ikon} aktif={!!aktif(m.ke)} />
              </span>
              {m.nama}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <header className="border-b-[3px] border-tepi bg-kartu">
      <div className="mx-auto flex h-16 max-w-6xl items-center lg:max-w-322 justify-between gap-2 px-3 sm:px-6">
        <Link href="/" aria-label="Beranda" className={`shrink-0 rounded-lg py-1 ${fokus}`}>
          <LogoKecil className="h-10" />
        </Link>
        {menuAtas("max-md:hidden")}
        <PilihTema />
      </div>
      {diIsi ? (
        menuAtas("px-1 pb-2 md:hidden")
      ) : (
        <nav
          aria-label="Menu utama"
          className="menu-bawah fixed inset-x-0 bottom-0 z-20 border-t-[3px] border-tepi bg-kartu pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <ul className="grid grid-cols-5 px-1 py-1.5">
            {MENU.map((m) => (
              <li key={m.ke}>
                <Link
                  href={m.ke}
                  aria-current={aktif(m.ke)}
                  className={`group flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold ${fokus}`}
                >
                  <span className="grid h-8 w-12 place-items-center rounded-full border-[2.5px] border-transparent group-aria-[current]:border-tepi group-aria-[current]:bg-biru group-aria-[current]:text-arang">
                    <IkonMenuUtama nama={m.ikon} aktif={!!aktif(m.ke)} />
                  </span>
                  {m.nama}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
