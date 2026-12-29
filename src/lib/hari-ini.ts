import { useSyncExternalStore } from "react";
import { hariIni, menitIni } from "./kalender";

/** Ikut berganti selama halaman dibiarkan terbuka, juga saat lewat tengah malam. */
function langganan(ulang: () => void) {
  const jeda = setInterval(ulang, 30_000);
  document.addEventListener("visibilitychange", ulang);
  return () => {
    clearInterval(jeda);
    document.removeEventListener("visibilitychange", ulang);
  };
}

const belumTahu = () => undefined;

/** Nomor hari ini; kosong sebelum halaman aktif di browser, karena halamannya dibuat lebih dulu di server. */
export const useHariIni = () => useSyncExternalStore<number | undefined>(langganan, hariIni, belumTahu);

/** Sama seperti `useHariIni`, dalam menit. */
export const useMenitIni = () => useSyncExternalStore<number | undefined>(langganan, menitIni, belumTahu);
