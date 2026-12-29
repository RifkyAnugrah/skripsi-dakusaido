"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { mulaiSinkron, useKeadaan } from "@/lib/sinkron";
import { ambilTujuan } from "@/lib/tujuan";

/** Dipasang di semua halaman karena tugas juga bisa dicentang dari luar Peta. */
export function Sinkronisasi() {
  const router = useRouter();
  const { sedangMasuk, gagalMasuk, baruMasuk } = useKeadaan();
  const menunggu = useRef(false);

  useEffect(() => mulaiSinkron(), []);

  // Google selalu kembali ke /alur; dari sana pengguna diantar ke halaman terakhirnya.
  useEffect(() => {
    if (sedangMasuk) {
      menunggu.current = true;
      return;
    }
    if (!menunggu.current) return;
    menunggu.current = false;
    const tujuan = ambilTujuan();
    if (gagalMasuk) router.replace(`/masuk?dari=${encodeURIComponent(tujuan)}`);
    else if (tujuan !== "/alur") router.replace(tujuan);
  }, [sedangMasuk, gagalMasuk, router]);

  // Di atas, supaya tidak menutupi tombol di bawah layar.
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-17 z-30 flex justify-center px-4 lg:top-20">
      {baruMasuk && (
        <p className="muncul rounded-2xl border border-garis-tegas bg-popup px-4 py-3 text-sm font-semibold shadow-lg">
          Progres tersimpan
        </p>
      )}
    </div>
  );
}
