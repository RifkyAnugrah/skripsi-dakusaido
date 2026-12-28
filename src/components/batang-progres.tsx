/** Warnanya mengikuti `data-dunia` terdekat; tanpa itu memakai biru. */
export function BatangProgres({ persen, label }: { persen: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={persen}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-4 overflow-hidden rounded-full border-2 border-tepi bg-latar"
    >
      <div
        className="h-full bg-[var(--dunia,var(--color-biru))] transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${persen}%` }}
      />
    </div>
  );
}
