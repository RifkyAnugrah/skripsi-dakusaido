import Image from "next/image";
import logoDakusaido from "@/gambar/logo-dakusaido.png";

/** Tulisan logonya gelap, jadi kotaknya selalu putih, termasuk di mode gelap. */
export function LogoGabungan({ className = "" }: { className?: string }) {
  return (
    <div className={`masuk-logo mx-auto w-fit rounded-2xl bg-white px-5 py-4 sm:px-8 sm:py-5 ${className}`}>
      <Image
        src={logoDakusaido}
        alt="Logo Dakusaido"
        loading="eager"
        sizes="(min-width: 40rem) 28rem, 18rem"
        className="h-auto w-full"
      />
    </div>
  );
}

/** Versi kecil untuk kepala halaman yang ringkas; `className` mengatur tingginya. */
export function LogoKecil({ className = "" }: { className?: string }) {
  return (
    <span className="shrink-0 rounded-lg bg-white px-1.5 py-1">
      <Image src={logoDakusaido} alt="" loading="eager" sizes="7rem" className={`w-auto ${className}`} />
    </span>
  );
}

/** Satu gigi roda berbentuk trapesium melengkung, tepat di arah jam 12. */
function jalurGigi(lebarSudut: number, dalam: number, luar: number) {
  const titik = (r: number, derajat: number) => {
    const a = ((derajat - 90) * Math.PI) / 180;
    return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  };
  const bawah = lebarSudut / 2;
  const atas = bawah * 0.74;
  return (
    `M${titik(dalam, -bawah)} L${titik(luar, -atas)} ` +
    `A${luar} ${luar} 0 0 1 ${titik(luar, atas)} L${titik(dalam, bawah)} ` +
    `A${dalam} ${dalam} 0 0 0 ${titik(dalam, -bawah)}Z`
  );
}

/** Roda gigi besar di latar kepala halaman; `putaran` memajukannya satu gigi. */
export function RodaLatar({
  jumlah = 26,
  tinggiGigi = 11,
  lubang = 0,
  putaran = 0,
  className = "",
}: {
  jumlah?: number;
  tinggiGigi?: number;
  /** Jari-jari lubang di tengah; 0 berarti roda penuh. */
  lubang?: number;
  putaran?: number;
  className?: string;
}) {
  const langkah = 360 / jumlah;
  const badan = 97 - tinggiGigi;
  const gigi = jalurGigi(langkah * 0.62, badan - 0.5, 97);
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <g className="roda" style={{ transform: `rotate(${putaran * langkah}deg)` }}>
        <circle
          cx="100"
          cy="100"
          r={(badan + lubang) / 2}
          fill={lubang ? "none" : "currentColor"}
          stroke="currentColor"
          strokeWidth={badan - lubang}
        />
        {Array.from({ length: jumlah }, (_, i) => (
          <path
            key={i}
            d={gigi}
            fill="currentColor"
            transform={`rotate(${i * langkah} 100 100)`}
          />
        ))}
      </g>
    </svg>
  );
}
