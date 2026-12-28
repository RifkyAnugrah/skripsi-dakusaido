import type { ComponentProps } from "react";

export const gayaKartu = "rounded-kartu border border-garis bg-kartu";

export const Kartu = ({ className = "", ...sisa }: ComponentProps<"section">) => (
  <section className={`${gayaKartu} ${className}`} {...sisa} />
);
