"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { mulaiSinkron, useKeadaan } from "@/lib/sinkron";
import { ambilTujuan } from "@/lib/tujuan";

/** Dipasang di semua halaman karena tugas juga bisa dicentang dari luar Dashboard. */
export function Sinkronisasi() {
  const router = useRouter();
  const { sedangMasuk, gagalMasuk } = useKeadaan();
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

  return null;
}
