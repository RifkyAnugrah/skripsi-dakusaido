import type { ComponentProps } from "react";

/** Label kecil di dalam kartu, misalnya nama acara di sebuah pos. */
export const Label = ({ className = "", ...sisa }: ComponentProps<"p">) => (
  <p className={`rounded-xl bg-lembut px-2.5 py-1 text-xs font-extrabold text-tinta ${className}`} {...sisa} />
);
