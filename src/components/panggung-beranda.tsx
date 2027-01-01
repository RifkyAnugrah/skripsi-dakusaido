"use client";

import { useRef, useState, type ReactNode } from "react";
import { useTerlihat } from "@/lib/gerak";
import { TombolJeda } from "./tombol-jeda";

/** Gerakan di dalamnya berhenti selama tidak terlihat di layar. */
export function SaatTerlihat({ className, children }: { className?: string; children: ReactNode }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terlihat = useTerlihat(wadah, 0, true);
  return (
    <div ref={wadah} data-jeda={!terlihat} className={className}>
      {children}
    </div>
  );
}

/** Bagian Beranda dengan satu tombol jeda untuk semua gerakan di dalamnya, termasuk di `kepala`. */
export function PanggungBeranda({
  kepala,
  judul,
  className = "",
  children,
}: {
  kepala?: ReactNode;
  judul: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const [dijeda, setDijeda] = useState(false);
  return (
    <div data-jeda={dijeda}>
      {kepala}
      <section className={className}>
        <div className="flex min-h-11 items-start justify-between gap-4">
          <div className="self-center">{judul}</div>
          <TombolJeda dijeda={dijeda} onClick={() => setDijeda(!dijeda)} />
        </div>
        {children}
      </section>
    </div>
  );
}
