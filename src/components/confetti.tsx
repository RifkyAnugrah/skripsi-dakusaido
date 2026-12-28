import type { CSSProperties } from "react";
import { useKurangiGerak } from "@/lib/gerak";

const WARNA = ["#56bdff", "#b99dff", "#ff94bc", "#ffa24a", "#ffd43b", "#7bd881"];

/** Arah tiap potongan tetap, supaya hasilnya sama setiap kali digambar ulang. */
const POTONGAN = Array.from({ length: 30 }, (_, i) => {
  const sudut = (i * 137.5 * Math.PI) / 180;
  const jauh = 110 + ((i * 53) % 130);
  return {
    "--ke-x": `${Math.round(Math.cos(sudut) * jauh)}px`,
    "--ke-y": `${Math.round(Math.sin(sudut) * jauh + 60)}px`,
    "--putar": `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg`,
    backgroundColor: WARNA[i % WARNA.length],
    animationDelay: `${(i % 5) * 0.04}s`,
  } as CSSProperties;
});

export function Confetti() {
  const kurangiGerak = useKurangiGerak();
  if (kurangiGerak) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {POTONGAN.map((gaya, i) => (
        <span key={i} className="confetti" style={gaya} />
      ))}
    </div>
  );
}
