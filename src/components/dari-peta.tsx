import { useSearchParams } from "next/navigation";
import { posMilik, SEMUA_TUGAS } from "@/lib/alur";
import type { KodeLembar } from "@/lib/lembar";
import { ubahCentang, useCentang } from "@/lib/progres";
import { IkonCentang } from "./ikon-peta";
import { TautanTombol, Tombol } from "./tombol";

/** Tugas yang mengantar pengguna ke /isi, dari alamat `?tugas=`; kosong bila tidak dari peta. */
function useTugasAsal() {
  const id = useSearchParams().get("tugas");
  return SEMUA_TUGAS.find((t) => t.id === id);
}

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
    <div className="mb-4">
      <TautanTombol href={`/alur#${posMilik(tugas.id)}`}>
        <PanahKiri /> Kembali ke peta
      </TautanTombol>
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
    <div className="mx-auto mb-4 max-w-lg rounded-2xl bg-lembut p-3 text-sm">
      <p className="font-extrabold">{tugas.judul}</p>
      {!selesai && (tugas.lembar?.length ?? 0) > 1 && (
        <p>Tugas ini butuh {tugas.lembar?.length} lembar. Tandai kalau semuanya sudah dibuat.</p>
      )}
      <div className="mt-2 mb-1 flex flex-wrap items-center gap-3">
        {selesai ? (
          <p className="flex items-center gap-1.5 font-bold">
            <IkonCentang className="size-5" /> Selesai
          </p>
        ) : (
          <Tombol jenis="utama" onClick={() => ubahCentang(tugas.id, true)}>
            <IkonCentang className="size-5" /> Tandai tugas selesai
          </Tombol>
        )}
        <TautanTombol href={`/alur#${posMilik(tugas.id)}`}>
          Kembali ke peta
        </TautanTombol>
      </div>
    </div>
  );
}
