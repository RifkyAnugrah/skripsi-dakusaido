"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { gerakDikurangi } from "@/lib/gerak";
import { WadahGeser } from "./geser";
import { KUNCI_TEMA, WARNA_KEPALA, type Tema } from "@/lib/tema";

const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());

const baca = (): Tema => (document.documentElement.dataset.tema as Tema | undefined) ?? "perangkat";

function pasang(tema: string | null) {
  if (tema === "terang" || tema === "gelap") document.documentElement.dataset.tema = tema;
  else delete document.documentElement.dataset.tema;
  kabari();
}

function simpanTema(tema: Tema) {
  pasang(tema);
  try {
    if (tema === "perangkat") localStorage.removeItem(KUNCI_TEMA);
    else localStorage.setItem(KUNCI_TEMA, tema);
  } catch {
    // Penyimpanan diblokir: temanya tetap berubah sampai halaman ditutup.
  }
}

/** Apakah layar benar-benar gelap dengan tema ini; "perangkat" mengikuti pengaturan HP atau laptop. */
const tampakGelap = (tema: Tema) =>
  tema === "gelap" || (tema === "perangkat" && matchMedia("(prefers-color-scheme: dark)").matches);

const LAMA_SAPUAN = 760;
/** Cepat di awal lalu melambat halus, supaya terasa langsung menanggapi ketukan. */
const GERAK_SAPUAN = "cubic-bezier(0.22, 1, 0.36, 1)";
/** Cincin biru di tepi lingkaran; hanya dipasang bila browser mendukung mask. */
const CINCIN = "radial-gradient(closest-side, transparent calc(100% - 18px), #000 calc(100% - 5px), transparent 100%)";

/**
 * Ganti tema dengan sapuan: tampilan baru melebar dalam lingkaran dari tombol yang ditekan,
 * diiringi cincin biru di tepinya. Tanpa animasi bila warnanya tidak berubah, gerakan dikurangi
 * di perangkat, atau browser belum mendukung.
 */
function ubahTema(tema: Tema, asal: Element | null) {
  const akar = document.documentElement;
  const bisa = asal && "startViewTransition" in document && tampakGelap(baca()) !== tampakGelap(tema) && !gerakDikurangi();
  if (!bisa) {
    simpanTema(tema);
    return;
  }

  const kotak = asal.getBoundingClientRect();
  const x = kotak.left + kotak.width / 2;
  const y = kotak.top + kotak.height / 2;
  // Jarak ke sudut layar terjauh, supaya lingkarannya menutup seluruh layar.
  const jari = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  let cincin: HTMLDivElement | undefined;
  if (CSS.supports("mask-image", CINCIN)) {
    cincin = document.createElement("div");
    cincin.className = "cincin-sapuan";
  }

  akar.dataset.sapuan = "";
  const transisi = document.startViewTransition(() => {
    flushSync(() => simpanTema(tema));
    // Hanya ada di tampilan baru, jadi browser memberinya lapisan sendiri di atas halaman.
    if (cincin) document.body.append(cincin);
  });
  const waktu = { duration: LAMA_SAPUAN, easing: GERAK_SAPUAN };
  transisi.ready
    .then(() => {
      akar.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${jari}px at ${x}px ${y}px)`] },
        { ...waktu, pseudoElement: "::view-transition-new(root)" },
      );
      if (!cincin) return;
      // Cincinnya sedikit lebih besar dari lingkaran supaya tepinya bercahaya di luar batas warna baru.
      const ukuran = (r: number) => ({ maskSize: `${2 * r}px ${2 * r}px`, maskPosition: `${x - r}px ${y - r}px` });
      const lapisan = "::view-transition-group(cincin-sapuan)";
      akar.animate([ukuran(6), ukuran(jari + 6)], { ...waktu, fill: "forwards", pseudoElement: lapisan });
      akar.animate({ opacity: [0.9, 0.9, 0] }, { duration: LAMA_SAPUAN, fill: "forwards", pseudoElement: lapisan });
    })
    .catch(() => {});
  transisi.finished.finally(() => {
    cincin?.remove();
    delete akar.dataset.sapuan;
  });
}

/** Tab lain yang sedang terbuka ikut berganti tema. */
function saatDisimpan(e: StorageEvent) {
  if (e.key === KUNCI_TEMA || e.key === null) pasang(e.key && e.newValue);
}

function dengarkan(ulang: () => void) {
  if (!pendengar.size) window.addEventListener("storage", saatDisimpan);
  pendengar.add(ulang);
  return () => {
    pendengar.delete(ulang);
    if (!pendengar.size) window.removeEventListener("storage", saatDisimpan);
  };
}

const garis = {
  viewBox: "0 0 24 24",
  "aria-hidden": true,
  className: "size-5 shrink-0",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const TEMA: { kode: Tema; label: string; ikon: ReactNode }[] = [
  {
    kode: "perangkat",
    label: "Perangkat",
    ikon: (
      <svg {...garis}>
        <path d="M4 5h16v11H4zM9 20h6M12 16v4" />
      </svg>
    ),
  },
  {
    kode: "terang",
    label: "Terang",
    ikon: (
      <svg {...garis}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
      </svg>
    ),
  },
  {
    kode: "gelap",
    label: "Gelap",
    ikon: (
      <svg {...garis}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
    ),
  },
];

const useTema = () => useSyncExternalStore(dengarkan, baca, () => "perangkat" as const);

/** Bilah alamat browser di HP mengikuti tema yang dipilih sendiri. Dipasang di semua halaman. */
export function WarnaBilah() {
  const tema = useTema();
  useEffect(() => {
    if (tema === "perangkat") return;
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = WARNA_KEPALA[tema];
    document.head.prepend(meta);
    return () => meta.remove();
  }, [tema]);
  return null;
}

export function PilihTema() {
  const tema = useTema();
  return (
    <fieldset>
      <legend className="sr-only">Tema tampilan</legend>
      <WadahGeser kunci={tema} className="isolate grid grid-cols-3 gap-1 rounded-2xl border border-garis p-1">
        {TEMA.map((t) => (
          <label
            key={t.kode}
            data-tema-ikon={t.kode}
            className="pilihan-tema relative flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-xs font-extrabold text-redup hover:text-tinta has-checked:text-tautan has-focus-visible:outline-3 has-focus-visible:outline-fokus"
          >
            <input
              type="radio"
              name="tema"
              className="sr-only"
              checked={tema === t.kode}
              onChange={(e) => ubahTema(t.kode, e.currentTarget.closest("label"))}
            />
            {/* Latar pilihan yang aktif; bergeser dari pilihan lama saat tema berganti. */}
            {tema === t.kode && (
              <span aria-hidden data-penanda className="absolute inset-0 -z-1 rounded-xl border border-utama/50 bg-utama/15" />
            )}
            {t.ikon}
            {t.label}
          </label>
        ))}
      </WadahGeser>
    </fieldset>
  );
}
