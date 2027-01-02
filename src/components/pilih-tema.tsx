"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { gerakDikurangi } from "@/lib/gerak";
import { WadahGeser } from "./geser";
import { KUNCI_TEMA, WARNA_KEPALA, type Tema } from "@/lib/tema";

const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());

const baca = (): Tema => (document.documentElement.dataset.tema as Tema | undefined) ?? "perangkat";

/** Pilihan yang sudah ditekan tetapi warnanya masih menunggu sapuan selesai. */
let tertunda: Tema | undefined;
/** Yang ditampilkan tombol tema: pilihan baru langsung tampak walau warnanya belum berganti. */
const bacaPilihan = (): Tema => tertunda ?? baca();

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

/** Warna latar tiap tema; sama dengan --color-latar di globals.css. */
const WARNA_LATAR = { terang: "#f3f6f9", gelap: "#14181e" };

let giliran = 0;

/**
 * Ganti tema dengan sapuan: lingkaran berwarna latar tema baru melebar dari tombol yang ditekan
 * sampai menutup layar, warnanya berganti di baliknya, lalu lingkarannya memudar.
 * Hanya transform dan opacity yang digerakkan, supaya tetap mulus di HP.
 * Tanpa animasi bila warnanya tidak berubah atau gerakan dikurangi di perangkat.
 */
function ubahTema(tema: Tema, asal: Element | null) {
  const ke = ++giliran;
  document.querySelectorAll(".sapuan-tema").forEach((e) => e.remove());
  const gelap = tampakGelap(tema);
  if (!asal || gelap === tampakGelap(baca()) || gerakDikurangi()) {
    tertunda = undefined;
    simpanTema(tema);
    return;
  }

  const kotak = asal.getBoundingClientRect();
  const x = kotak.left + kotak.width / 2;
  const y = kotak.top + kotak.height / 2;
  // Jarak ke sudut layar terjauh, supaya lingkarannya menutup seluruh layar.
  const jari = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));

  const bulatan = document.createElement("div");
  bulatan.className = "sapuan-tema";
  Object.assign(bulatan.style, {
    width: `${2 * jari}px`,
    height: `${2 * jari}px`,
    left: `${x - jari}px`,
    top: `${y - jari}px`,
    background: gelap ? WARNA_LATAR.gelap : WARNA_LATAR.terang,
  });
  // Di dalam pop-up yang terbuka, supaya lingkarannya juga menutup pop-up itu.
  (asal.closest("dialog[open]") ?? document.body).append(bulatan);

  // Tombolnya langsung menandai pilihan baru selagi lingkarannya melebar.
  tertunda = tema;
  kabari();

  bulatan
    .animate({ transform: ["scale(0)", "scale(1)"] }, { duration: 420, easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "forwards" })
    .finished.then(() => {
      if (ke !== giliran) return;
      tertunda = undefined;
      flushSync(() => simpanTema(tema));
      return bulatan.animate({ opacity: [1, 0] }, { duration: 280, easing: "ease-out", fill: "forwards" }).finished;
    })
    .catch(() => {})
    .finally(() => bulatan.remove());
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

const useTema = () => useSyncExternalStore(dengarkan, bacaPilihan, () => "perangkat" as const);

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
