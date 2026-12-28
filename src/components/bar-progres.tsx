/** Warnanya mengikuti `data-dunia` terdekat; tanpa itu memakai warna utama. */
export function BarProgres({ persen, label }: { persen: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={persen}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-3 overflow-hidden rounded-full bg-garis"
    >
      <div
        className="h-full rounded-full bg-[var(--dunia,var(--color-utama))] transition-[width] duration-500"
        style={{ width: `${persen}%` }}
      />
    </div>
  );
}
