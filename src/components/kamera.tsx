import type { ReactNode } from "react";
import type { Bidik } from "@/lib/bidik";
import { KERTAS } from "@/lib/kanvas";
import "./beranda.css";

/** Meja tempat lembar contoh diletakkan; isinya `Kamera`. Ukurannya harus 4:3, sama dengan `RASIO` di bidik.ts. */
export const gayaMeja = "meja relative isolate overflow-hidden rounded-kartu border border-garis";

/** Memperbesar dan menggeser isinya, yaitu satu lembar, supaya `bidik` memenuhi jendelanya. */
export const Kamera = ({ bidik, className = "", children }: { bidik: Bidik; className?: string; children: ReactNode }) => (
  <div
    className={`kamera absolute inset-x-0 top-0 origin-top-left ${className}`}
    style={{
      aspectRatio: `${KERTAS.lebar} / ${KERTAS.tinggi}`,
      transform: `scale(${(KERTAS.lebar / bidik.lebar).toFixed(4)}) translate(${((-bidik.x / KERTAS.lebar) * 100).toFixed(3)}%, ${((-bidik.y / KERTAS.tinggi) * 100).toFixed(3)}%)`,
    }}
  >
    {children}
  </div>
);
