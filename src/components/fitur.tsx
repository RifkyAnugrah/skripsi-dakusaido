import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { RUJUKAN } from "@/lib/rujukan";
import { IkonCentang } from "./ikon-peta";
import { LangitSehari } from "./kapan-saja";
import { SaatTerlihat } from "./panggung-beranda";
import "./fitur.css";

export type Fitur = { href: string; gambar: ReactNode; judul: string; keterangan: string };

/** Semua fitur sekaligus, tiap kartu membuka halamannya. */
export const KartuFitur = ({ isi }: { isi: Fitur[] }) => (
  <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
    {isi.map(({ href, gambar, judul, keterangan }, i) => (
      <li key={judul}>
        <Link
          href={href}
          className="group flex h-full flex-col overflow-hidden rounded-kartu border border-garis bg-kartu transition-[border-color,translate] duration-200 hover:-translate-y-1 hover:border-utama focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
        >
          <SaatTerlihat className="bg-utama/10 px-1 pt-1 transition-colors group-hover:bg-utama/20">
            <div aria-hidden className="fitur" style={{ "--tunda": `${i * -1.3}s` } as CSSProperties}>
              {gambar}
            </div>
          </SaatTerlihat>
          <div className="p-3 sm:p-4">
            <h3 className="leading-tight font-extrabold text-balance group-hover:underline">{judul}</h3>
            <p className="mt-1 text-sm leading-snug text-pretty text-redup">{keterangan}</p>
          </div>
        </Link>
      </li>
    ))}
  </ul>
);

export const KapanSaja = ({ judul, isi }: { judul: string; isi: string[] }) => (
  <div className="grid overflow-hidden rounded-kartu border border-garis bg-kartu md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
    <SaatTerlihat className="md:order-last">
      <LangitSehari className="block aspect-[480/250] h-full w-full" />
    </SaatTerlihat>
    <div className="self-center p-4 sm:p-6">
      <h3 className="huruf-judul text-lg text-balance">{judul}</h3>
      <ul className="mt-3 grid gap-2.5">
        {isi.map((baris) => (
          <li key={baris} className="flex gap-2.5 text-sm leading-snug text-pretty">
            <IkonCentang className="size-5 shrink-0 text-tautan" />
            {baris}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const SEPARUH = Math.ceil(RUJUKAN.length / 2);

/** Dua baris dokumen yang berjalan berlawanan arah. */
export const DeretanRujukan = () => (
  <SaatTerlihat className="rujukan -mx-4 grid gap-5 overflow-hidden py-4 lg:mx-0">
    <BarisRujukan isi={RUJUKAN.slice(0, SEPARUH)} />
    <BarisRujukan isi={RUJUKAN.slice(SEPARUH)} balik />
  </SaatTerlihat>
);

/** Isinya ditulis dua kali supaya ulangannya tersambung; yang kedua hanya hiasan. */
const BarisRujukan = ({ isi, balik = false }: { isi: typeof RUJUKAN; balik?: boolean }) => (
  <div data-balik={balik} className="rujukan-jalan flex w-max">
    {[false, true].map((salinan) => (
      <ul key={String(salinan)} aria-hidden={salinan || undefined} className="flex gap-4 pr-4">
        {isi.map(({ nama, sumber, jenis }, i) => (
          <li
            key={nama}
            className={`flex aspect-3/4 w-34 shrink-0 flex-col border-t-4 border-aksi bg-white p-3 text-arang shadow-[0_1px_2px_rgb(0_0_0/0.18),0_10px_20px_-10px_rgb(0_0_0/0.4)] ${
              i % 2 ? "rotate-[1.5deg]" : "-rotate-[1.5deg]"
            }`}
          >
            <span className="w-fit rounded-md bg-[#dff1fe] px-1.5 py-0.5 text-xs font-extrabold text-[#0b4f7d]">{jenis}</span>
            <span className="mt-2.5 text-sm leading-tight font-extrabold text-balance">{nama}</span>
            <span aria-hidden className="mt-auto mb-2 grid gap-1.5 *:h-1 *:rounded-full *:bg-black/10">
              <span />
              <span />
              <span className="w-2/3" />
            </span>
            <span className="text-xs leading-tight text-[#4a5360]">{sumber}</span>
          </li>
        ))}
      </ul>
    ))}
  </div>
);
