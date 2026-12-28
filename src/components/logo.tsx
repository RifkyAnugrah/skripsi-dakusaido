import Image from "next/image";
import logoDakusaido from "@/gambar/logo-dakusaido.png";

/** Logo besar di kepala halaman; `className` mengatur lebarnya. */
export function LogoGabungan({ className = "" }: { className?: string }) {
  return (
    <Image
      src={logoDakusaido}
      alt="Logo Dakusaido"
      loading="eager"
      sizes="(min-width: 40rem) 20rem, 14rem"
      className={`masuk-logo mx-auto h-auto ${className}`}
    />
  );
}

/** Versi kecil untuk kepala halaman yang ringkas; `className` mengatur tingginya. */
export function LogoKecil({ className = "" }: { className?: string }) {
  return (
    <Image src={logoDakusaido} alt="" loading="eager" sizes="7rem" className={`w-auto shrink-0 ${className}`} />
  );
}
