const LAMA = 450;
const jeda = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

/** Gerakan sekali pada tombol yang baru ditekan; gayanya di globals.css (`data-gerak`). */
export function mainkan(elemen: HTMLElement, gerak: "kirim" | "cetak" | "tolak") {
  clearTimeout(jeda.get(elemen));
  delete elemen.dataset.gerak;
  // Tata letak dibaca supaya gerakan yang belum selesai diulang dari awal.
  void elemen.offsetWidth;
  elemen.dataset.gerak = gerak;
  jeda.set(elemen, setTimeout(() => delete elemen.dataset.gerak, LAMA));
}
