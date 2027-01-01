import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const KURANGI_GERAK = "(prefers-reduced-motion: reduce)";

export const gerakDikurangi = () => window.matchMedia(KURANGI_GERAK).matches;

/** Benar bila pengguna meminta gerakan dikurangi, dan sebelum halaman aktif di browser. */
export function useKurangiGerak(): boolean {
  return useSyncExternalStore(
    (f) => {
      const kueri = window.matchMedia(KURANGI_GERAK);
      kueri.addEventListener("change", f);
      return () => kueri.removeEventListener("change", f);
    },
    gerakDikurangi,
    () => true,
  );
}

/** Benar selama `bagian` dari elemennya terlihat di layar. */
export function useTerlihat(elemen: RefObject<HTMLElement | null>, bagian = 0, awal = false): boolean {
  const [terlihat, setTerlihat] = useState(awal);
  useEffect(() => {
    if (!elemen.current) return;
    const pengamat = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), { threshold: bagian });
    pengamat.observe(elemen.current);
    return () => pengamat.disconnect();
  }, [elemen, bagian]);
  return terlihat;
}

/** Memicu gerakan ikon di dalam tombol sekali saat ditekan. */
export function goyangkanSekali(e: { currentTarget: Element }) {
  e.currentTarget.dispatchEvent(new PointerEvent("pointerenter"));
}

let jedaRoda: ReturnType<typeof setTimeout> | undefined;

/**
 * Dipanggil tepat sebelum pengguna mengubah centang, supaya roda gigi di latar berputar
 * ke posisi barunya. Tanpa ini rodanya langsung pindah, misalnya saat progres disinkronkan.
 */
export function putarRoda() {
  document.documentElement.dataset.rodaMaju = "";
  clearTimeout(jedaRoda);
  jedaRoda = setTimeout(() => delete document.documentElement.dataset.rodaMaju, 700);
}

/** Memfokuskan elemen dan menggulirnya sampai terlihat. */
export function menujuElemen(elemen: HTMLElement | null, letak: ScrollLogicalPosition = "center") {
  elemen?.focus({ preventScroll: true });
  elemen?.scrollIntoView({
    block: letak,
    behavior: gerakDikurangi() ? "auto" : "smooth",
  });
}

/** Menuju isian yang kurang, lalu memberinya kilasan warna setelah gulirnya sampai. */
export function tunjukkanElemen(elemen: HTMLElement | null) {
  menujuElemen(elemen);
  if (gerakDikurangi()) return;
  elemen?.animate(
    [{ backgroundColor: "color-mix(in srgb, var(--color-utama) 30%, var(--color-kartu))" }, {}],
    { duration: 700, delay: 250, easing: "ease-out" },
  );
}
