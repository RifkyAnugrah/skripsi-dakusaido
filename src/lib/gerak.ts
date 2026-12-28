import { useSyncExternalStore } from "react";

const KURANGI_GERAK = "(prefers-reduced-motion: reduce)";

/** Benar bila pengguna meminta gerakan dikurangi, dan sebelum halaman aktif di browser. */
export function useKurangiGerak(): boolean {
  return useSyncExternalStore(
    (f) => {
      const kueri = window.matchMedia(KURANGI_GERAK);
      kueri.addEventListener("change", f);
      return () => kueri.removeEventListener("change", f);
    },
    () => window.matchMedia(KURANGI_GERAK).matches,
    () => true,
  );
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

/** Memfokuskan isian dan menggulirnya ke tengah layar. */
export function menujuElemen(elemen: HTMLElement | null) {
  elemen?.focus({ preventScroll: true });
  elemen?.scrollIntoView({
    block: "center",
    behavior: window.matchMedia(KURANGI_GERAK).matches ? "auto" : "smooth",
  });
}
