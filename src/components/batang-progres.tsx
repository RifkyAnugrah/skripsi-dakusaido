export function BatangProgres({ persen, label }: { persen: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={persen}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 overflow-hidden rounded-full bg-garis"
    >
      <div
        className="h-full rounded-full bg-oranye transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${persen}%` }}
      />
    </div>
  );
}
