"use client";

import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { TautanTombol } from "./tombol";

/** Semua tombol masuk menuju /masuk sambil membawa alamat halaman sekarang. */
export function TautanMasuk({ saatPindah, ...sisa }: Omit<ComponentProps<typeof TautanTombol>, "href"> & { saatPindah?: () => void }) {
  const router = useRouter();
  return (
    <TautanTombol
      href="/masuk"
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const { pathname, search, hash } = window.location;
        saatPindah?.();
        router.push(`/masuk?dari=${encodeURIComponent(pathname + search + hash)}`);
      }}
      {...sisa}
    />
  );
}
