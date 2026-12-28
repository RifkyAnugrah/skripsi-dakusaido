export function BarProgres({ persen, label }: { persen: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={persen}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-kunci"
    >
      {/* Digeser, bukan dilebarkan, supaya ujungnya tetap bulat dan gerakannya ringan. */}
      <div
        className="h-full rounded-full bg-utama transition-transform duration-500"
        style={{ transform: `translateX(${persen - 100}%)` }}
      />
    </div>
  );
}
