"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IkonMenuUtama, type IkonMenu } from "./ikon-peta";
import { LogoKecil } from "./logo";
import { PopupProfil } from "./profil";

type Butir = { ke: string; nama: string; ikon: IkonMenu };
const DASHBOARD: Butir = { ke: "/alur", nama: "Dashboard", ikon: "peta" };
const LEMBAR: Butir = { ke: "/isi", nama: "Lembar", ikon: "lembar" };
const PESAN: Butir = { ke: "/pesan", nama: "Pesan", ikon: "pesan" };
const BERKAS: Butir = { ke: "/berkas", nama: "Berkas", ikon: "map" };

const fokus = "focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fokus";

const gayaSamping =
  "flex h-13 w-full cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-transparent px-4 text-xs font-bold tracking-wider text-redup uppercase transition-colors " +
  "hover:border-garis hover:bg-lembut hover:text-tinta aria-[current]:border-utama/45 aria-[current]:bg-utama/12 aria-[current]:font-extrabold aria-[current]:text-tautan " +
  `aria-[current]:shadow-[0_3px_0_color-mix(in_srgb,var(--color-utama-bibir)_25%,transparent)] ${fokus}`;

const gayaBawah = `group flex h-full min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl text-xs leading-none font-extrabold text-redup aria-[current]:text-tautan ${fokus}`;

/** Menu semua halaman: di kiri layar lebar, melayang di bawah layar HP. /masuk tidak memakainya. */
export function Menu() {
  const jalur = usePathname();
  const [profil, setProfil] = useState(false);
  if (jalur === "/masuk") return null;
  const aktif = (ke: string) => (jalur.startsWith(ke) ? ("page" as const) : undefined);

  const samping = (m: Butir) => (
    <li key={m.ke}>
      <Link href={m.ke} aria-current={aktif(m.ke)} className={gayaSamping}>
        <IkonMenuUtama nama={m.ikon} aktif={!!aktif(m.ke)} ukuran={25} />
        {m.nama}
      </Link>
    </li>
  );
  const kapsul =
    "grid place-items-center rounded-2xl border-2 border-transparent px-2.5 py-1 group-aria-[current]:border-utama/45 group-aria-[current]:bg-utama/15 min-[22.5rem]:px-3";
  const bawah = (m: Butir) => (
    <li key={m.ke} className="h-full">
      <Link href={m.ke} aria-current={aktif(m.ke)} className={gayaBawah}>
        <span className={kapsul}>
          <IkonMenuUtama nama={m.ikon} aktif={!!aktif(m.ke)} ukuran={24} />
        </span>
        {m.nama}
      </Link>
    </li>
  );
  const bukaProfil = { type: "button", "aria-haspopup": "dialog", onClick: () => setProfil(true) } as const;

  return (
    <>
      {jalur !== "/alur" && (
        <div className="flex h-12 items-center border-b-2 border-garis/60 px-4 lg:hidden">
          <Beranda />
        </div>
      )}

      <aside className="menu-samping fixed inset-y-0 left-0 z-20 flex w-64 flex-col overflow-y-auto border-r-2 border-garis bg-latar px-4 max-lg:hidden">
        <Link href="/" className={`mt-5 mb-3 flex w-fit items-center gap-3 rounded-xl px-3 py-2 ${fokus}`}>
          <LogoKecil className="h-10" />
          <span className="sr-only">Beranda</span>
        </Link>
        <nav aria-label="Menu utama">
          <ul className="grid gap-2">
            {[DASHBOARD, LEMBAR, PESAN, BERKAS].map(samping)}
            <li>
              <button {...bukaProfil} className={gayaSamping}>
                <IkonMenuUtama nama="profil" aktif={false} ukuran={25} />
                Profil
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      <nav
        aria-label="Menu utama"
        className="menu-bawah fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-lg lg:hidden"
      >
        <ul className="grid h-17 grid-cols-[1fr_1fr_auto_1fr_1fr] items-center rounded-3xl border-2 border-garis bg-kartu px-1.5 shadow-[0_5px_0_var(--color-bibir)]">
          {[LEMBAR, PESAN].map(bawah)}
          <li>
            <Link
              href={DASHBOARD.ke}
              aria-current={aktif(DASHBOARD.ke)}
              className={`group -mt-7 flex flex-col items-center gap-1 rounded-2xl text-xs leading-none font-extrabold text-redup aria-[current]:text-tautan ${fokus}`}
            >
              <span className="grid size-16 place-items-center rounded-full border-4 border-latar bg-bintang text-(--teks-gelap) shadow-[0_5px_0_var(--color-utama-bibir)] transition-[translate] group-active:translate-y-0.75 group-aria-[current]:bg-utama group-aria-[current]:text-atas-utama">
                <IkonMenuUtama nama={DASHBOARD.ikon} aktif={!!aktif(DASHBOARD.ke)} ukuran={28} />
              </span>
              <span className="mt-0.5">{DASHBOARD.nama}</span>
            </Link>
          </li>
          {bawah(BERKAS)}
          <li className="h-full">
            <button {...bukaProfil} className={`${gayaBawah} w-full`}>
              <span className={kapsul}>
                <IkonMenuUtama nama="profil" aktif={false} ukuran={24} />
              </span>
              Profil
            </button>
          </li>
        </ul>
      </nav>

      <PopupProfil terbuka={profil} saatTutup={() => setProfil(false)} />
    </>
  );
}

/** Logo kecil menuju Beranda; dipakai di bagian atas halaman pada HP. */
export const Beranda = () => (
  <Link href="/" aria-label="Beranda" className={`flex min-h-11 items-center rounded-lg ${fokus}`}>
    <LogoKecil className="h-7 sm:h-8" />
  </Link>
);
