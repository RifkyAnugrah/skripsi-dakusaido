"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { WadahGeser } from "./geser";
import { IkonMenuUtama, type IkonMenu } from "./ikon-peta";
import { LogoKecil } from "./logo";
import { PopupProfil, SimpanProgres } from "./profil";

type Butir = { ke: string; nama: string; ikon: IkonMenu };
const PETA: Butir = { ke: "/alur", nama: "Peta", ikon: "peta" };
const LEMBAR: Butir = { ke: "/isi", nama: "Lembar", ikon: "lembar" };
const PESAN: Butir = { ke: "/pesan", nama: "Pesan", ikon: "pesan" };
const BERKAS: Butir = { ke: "/berkas", nama: "Berkas", ikon: "map" };

const fokus = "focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fokus";

const gayaAtas =
  "relative flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border border-transparent px-3.5 text-sm font-bold text-redup transition-colors " +
  `hover:text-tinta aria-[current]:text-tautan ${fokus}`;

/** Latar menu yang sedang dibuka; bergeser saat pindah halaman. */
const Penanda = () => (
  <span aria-hidden data-penanda className="absolute -inset-px -z-1 rounded-2xl border border-utama/50 bg-utama/15" />
);

/** Labelnya di dasar kotak, supaya kelima label sejajar. */
const gayaBawah = `group relative flex h-full w-full min-w-0 cursor-pointer flex-col items-center justify-end gap-1 rounded-2xl pb-2 text-xs leading-none font-bold text-redup aria-[current]:text-tautan ${fokus}`;

export function Menu() {
  const jalur = usePathname();
  const sebelumnya = useRef(jalur);

  // Ikon menu yang baru dipilih bergoyang sekali.
  useEffect(() => {
    if (sebelumnya.current === jalur) return;
    sebelumnya.current = jalur;
    document
      .querySelectorAll('nav[aria-label="Menu utama"] a[aria-current]')
      .forEach((a) => a.dispatchEvent(new PointerEvent("pointerenter")));
  }, [jalur]);

  return <IsiMenu jalur={jalur} />;
}

/** Menu semua halaman: di atas layar lebar, melayang di bawah layar HP. /masuk tidak memakainya. */
export function IsiMenu({ jalur }: { jalur: string }) {
  const [profil, setProfil] = useState(false);
  if (jalur === "/masuk") return null;
  const aktif = (ke: string) => (jalur.startsWith(ke) ? ("page" as const) : undefined);
  const bukaProfil = { type: "button", "aria-haspopup": "dialog", onClick: () => setProfil(true) } as const;

  const kapsul =
    "relative grid place-items-center rounded-2xl border border-transparent px-2.5 py-1 min-[22.5rem]:px-3";
  const bawah = (m: Butir) => (
    <li key={m.ke} className="h-full min-w-0">
      <Link href={m.ke} aria-current={aktif(m.ke)} className={gayaBawah}>
        <span className={kapsul}>
          {aktif(m.ke) && <Penanda />}
          <IkonMenuUtama nama={m.ikon} aktif={!!aktif(m.ke)} ukuran={24} />
        </span>
        {m.nama}
      </Link>
    </li>
  );

  return (
    <>
      <header className="z-20 border-b border-garis bg-kartu lg:sticky lg:top-0">
        <div className="mx-auto flex h-14 max-w-360 items-center justify-between gap-4 px-4 lg:h-16 lg:px-8">
          <Link href="/" aria-label="Beranda" className={`flex min-h-11 shrink-0 items-center rounded-lg ${fokus}`}>
            <LogoKecil className="h-8 lg:h-10" />
          </Link>
          <div className="flex items-center gap-3">
            {jalur === "/alur" && <SimpanProgres />}
            <nav aria-label="Menu utama" className="max-lg:hidden">
              <WadahGeser kunci={jalur} className="isolate">
              <ul className="flex items-center gap-1">
                {[PETA, LEMBAR, PESAN, BERKAS].map((m) => (
                  <li key={m.ke}>
                    <Link href={m.ke} aria-current={aktif(m.ke)} className={gayaAtas}>
                      {aktif(m.ke) && <Penanda />}
                      <IkonMenuUtama nama={m.ikon} aktif={!!aktif(m.ke)} ukuran={22} />
                      {m.nama}
                    </Link>
                  </li>
                ))}
                <li>
                  <button {...bukaProfil} className={gayaAtas}>
                    <IkonMenuUtama nama="profil" aktif={profil} ukuran={22} />
                    Profil
                  </button>
                </li>
              </ul>
              </WadahGeser>
            </nav>
          </div>
        </div>
      </header>

      {/* Isi halaman memudar sebelum lewat di belakang menu; di /isi tempatnya sudah tertutup bar tombol. */}
      {!jalur.startsWith("/isi") && <div aria-hidden className="alas-menu lg:hidden" />}
      <nav
        aria-label="Menu utama"
        className="menu-bawah fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-lg lg:hidden"
      >
        <WadahGeser kunci={jalur}>
        <ul className="isolate grid h-17 grid-cols-[1fr_1fr_auto_1fr_1fr] items-center rounded-3xl border border-garis-tegas bg-kartu px-1.5">
          {[LEMBAR, PESAN].map(bawah)}
          <li className="h-full w-19 px-1">
            <Link href={PETA.ke} aria-current={aktif(PETA.ke)} className={gayaBawah}>
              <span className="absolute -top-7.5 left-1/2 -translate-x-1/2">
                <span className="timbul grid size-16 place-items-center rounded-full border-4 border-kartu bg-utama text-atas-utama [--tebal:5px]">
                  <IkonMenuUtama nama={PETA.ikon} aktif={!!aktif(PETA.ke)} ukuran={28} />
                </span>
              </span>
              {PETA.nama}
            </Link>
          </li>
          {bawah(BERKAS)}
          <li className="h-full min-w-0">
            <button {...bukaProfil} className={gayaBawah}>
              <span className={kapsul}>
                <IkonMenuUtama nama="profil" aktif={profil} ukuran={24} />
              </span>
              Profil
            </button>
          </li>
        </ul>
        </WadahGeser>
      </nav>

      <PopupProfil terbuka={profil} saatTutup={() => setProfil(false)} />
    </>
  );
}
