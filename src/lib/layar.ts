import { useSyncExternalStore } from "react";

/** Sama dengan `lg` di Tailwind: mulai lebar ini peta dan isi pos tampil berdampingan. */
const LEBAR = "(min-width: 64rem)";

export const layarLebar = () => window.matchMedia(LEBAR).matches;

/** Salah sebelum halaman aktif di browser. */
export function useLayarLebar(): boolean {
  return useSyncExternalStore(
    (f) => {
      const kueri = window.matchMedia(LEBAR);
      kueri.addEventListener("change", f);
      return () => kueri.removeEventListener("change", f);
    },
    layarLebar,
    () => false,
  );
}
