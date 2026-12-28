import type { ComponentProps } from "react";

export const gayaKartu = "rounded-kartu border border-garis bg-latar";

export const Kartu = ({ className = "", ...sisa }: ComponentProps<"section">) => (
  <section className={`${gayaKartu} ${className}`} {...sisa} />
);
