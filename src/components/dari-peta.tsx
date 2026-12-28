import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { posMilik, SEMUA_TUGAS } from "@/lib/alur";
import type { KodeLembar } from "@/lib/lembar";
import { ubahCentang, useCentang } from "@/lib/progres";
import { IkonCentang } from "./ikon-peta";

/** Tugas yang mengantar pengguna ke /isi, dari alamat `?tugas=`; kosong bila tidak dari peta. */
function useTugasAsal() {
  const id = useSearchParams().get("tugas");
  return SEMUA_TUGAS.find((t) => t.id === id);
}

const gayaTombol =
  "tombol-3d inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta";

const PanahKiri = () => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    className="size-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19 12H5m6-6-6 6 6 6" />
  </svg>
);

export function KembaliKePeta() {
  const tugas = useTugasAsal();
  if (!tugas) return null;
  return (
    <div className="mx-auto mb-5 max-w-7xl text-left lg:m-0 lg:shrink-0">
      <Link href={`/alur#${posMilik(tugas.id)}`} className={`${gayaTombol} bg-kartu text-tinta`}>
        <PanahKiri /> Kembali ke peta
      </Link>
    </div>
  );
}

/** Tampil setelah PDF dibuat. Tugasnya baru tercentang bila tombolnya ditekan. */
export function TandaiSelesai({ kode }: { kode: KodeLembar }) {
  const asal = useTugasAsal();
  const centang = useCentang();
  if (!asal) return null;
  // Lembarnya bisa diganti di halaman ini, jadi tugasnya mengikuti lembar yang baru dibuat.
  const tugas = asal.lembar?.includes(kode) ? asal : SEMUA_TUGAS.find((t) => t.lembar?.includes(kode));
  if (!tugas) return null;
  const selesai = !!centang[tugas.id];
  return (
    <div className="mx-auto mb-4 max-w-lg rounded-xl bg-biru-muda p-3 text-sm">
      <p className="font-semibold">{tugas.judul}</p>
      {!selesai && (tugas.lembar?.length ?? 0) > 1 && (
        <p>Tugas ini butuh {tugas.lembar?.length} lembar. Tandai kalau semuanya sudah dibuat.</p>
      )}
      <div className="mt-2 mb-1 flex flex-wrap items-center gap-3">
        {selesai ? (
          <p className="flex items-center gap-1.5 font-bold">
            <IkonCentang className="size-5" /> Selesai
          </p>
        ) : (
          <button
            type="button"
            onClick={() => ubahCentang(tugas.id, true)}
            className={`${gayaTombol} bg-emas text-arang`}
          >
            <IkonCentang className="size-5" /> Tandai tugas selesai
          </button>
        )}
        <Link href={`/alur#${posMilik(tugas.id)}`} className={`${gayaTombol} bg-kartu text-tinta`}>
          Kembali ke peta
        </Link>
      </div>
    </div>
  );
}
