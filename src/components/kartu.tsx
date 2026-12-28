import type { ComponentProps } from "react";

export const gayaKartu = "kartu-3d rounded-kartu bg-kartu";

export const Kartu = ({ className = "", ...sisa }: ComponentProps<"section">) => (
  <section className={`${gayaKartu} ${className}`} {...sisa} />
);
