"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { JiggiconComponent, JiggiconHandle, JiggiconVariant } from "jiggicons-react";
import Book from "jiggicons-react/icons/book";
import Calendar from "jiggicons-react/icons/calendar";
import Download from "jiggicons-react/icons/download";
import Flash from "jiggicons-react/icons/flash";
import Folder from "jiggicons-react/icons/folder";
import Lightbulb from "jiggicons-react/icons/lightbulb";
import MapIcon from "jiggicons-react/icons/map";
import Megaphone from "jiggicons-react/icons/megaphone";
import Message from "jiggicons-react/icons/message";
import Receipt from "jiggicons-react/icons/receipt";
import Send from "jiggicons-react/icons/send";
import Trophy from "jiggicons-react/icons/trophy";
import Upload from "jiggicons-react/icons/upload";

/** Diimpor satu per satu supaya hanya ikon yang dipakai yang ikut terunduh. */
const IKON = {
  buku: Book,
  kalender: Calendar,
  unduh: Download,
  darurat: Flash,
  map: Folder,
  ide: Lightbulb,
  peta: MapIcon,
  pengumuman: Megaphone,
  pesan: Message,
  lembar: Receipt,
  kirim: Send,
  piala: Trophy,
  unggah: Upload,
} satisfies Record<string, JiggiconComponent>;

export type NamaIkon = keyof typeof IKON;

const JEDA = 4000;
const GERAK_KURANG = "(prefers-reduced-motion: reduce)";

function dengarkanGerak(ulang: () => void) {
  const mq = window.matchMedia(GERAK_KURANG);
  mq.addEventListener("change", ulang);
  return () => mq.removeEventListener("change", ulang);
}

const useGerakKurang = () =>
  useSyncExternalStore(dengarkanGerak, () => window.matchMedia(GERAK_KURANG).matches, () => true);

export function IkonGoyang({
  nama,
  ukuran = 22,
  gaya = "outline",
  berkala = false,
  className = "",
}: {
  nama: NamaIkon;
  ukuran?: number;
  gaya?: JiggiconVariant;
  /** Bergoyang tiap beberapa detik. Pakai untuk satu ikon saja di satu layar. */
  berkala?: boolean;
  className?: string;
}) {
  const wadah = useRef<HTMLSpanElement>(null);
  const ikon = useRef<JiggiconHandle>(null);
  const diam = useGerakKurang();

  useEffect(() => {
    const elemen = wadah.current;
    if (!elemen || diam) return;
    // Bergoyang saat tombol atau tautan pembungkusnya disentuh, bukan hanya ikonnya.
    const pemicu = elemen.closest("a, button, label") ?? elemen;
    const goyang = () => ikon.current?.play();
    pemicu.addEventListener("pointerenter", goyang);
    pemicu.addEventListener("focus", goyang);

    let terlihat = false;
    let waktu: number | undefined;
    let pengamat: IntersectionObserver | undefined;
    if (berkala) {
      pengamat = new IntersectionObserver(([e]) => {
        terlihat = e.isIntersecting;
      });
      pengamat.observe(elemen);
      waktu = window.setInterval(() => {
        if (terlihat && document.visibilityState === "visible") goyang();
      }, JEDA);
    }
    return () => {
      pemicu.removeEventListener("pointerenter", goyang);
      pemicu.removeEventListener("focus", goyang);
      pengamat?.disconnect();
      window.clearInterval(waktu);
    };
  }, [berkala, diam]);

  const Ikon = IKON[nama];
  return (
    <span ref={wadah} aria-hidden="true" className={`inline-flex shrink-0 ${className}`}>
      <Ikon ref={ikon} size={ukuran} variant={gaya} animate="none" sound={false} />
    </span>
  );
}
