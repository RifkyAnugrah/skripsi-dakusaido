import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { posMilik, SEMUA_TUGAS } from "@/lib/alur";
import type { KodeLembar } from "@/lib/lembar";
import { ubahCentang, useCentang } from "@/lib/progres";
import { IkonPanahKiri } from "./ikon";
import { IkonCentang } from "./ikon-peta";
import { TautanTombol, Tombol } from "./tombol";
import { Urungkan } from "./urungkan";

/** Tugas yang mengantar pengguna ke /isi, dari alamat `?tugas=`; kosong bila tidak dari peta. */
function useTugasAsal() {
  const id = useSearchParams().get("tugas");
  return SEMUA_TUGAS.find((t) => t.id === id);
}

export function KembaliKePeta() {
  const tugas = useTugasAsal();
  if (!tugas) return null;
  return (
    <div className="mb-4">
      <TautanTombol href={`/alur#${posMilik(tugas.id)}`}>
        <IkonPanahKiri /> Kembali ke peta
      </TautanTombol>
    </div>
  );
}

/** Tampil setelah PDF dibuat. Tugasnya baru tercentang bila tombolnya ditekan. */
export function TandaiSelesai({ kode }: { kode: KodeLembar }) {
  const asal = useTugasAsal();
  const centang = useCentang();
  const [barusan, setBarusan] = useState(false);
  const [bisaUrung, setBisaUrung] = useState(false);

  useEffect(() => {
    if (!bisaUrung) return;
    const jeda = setTimeout(() => setBisaUrung(false), 5000);
    return () => clearTimeout(jeda);
  }, [bisaUrung]);

  if (!asal) return null;
  // Lembarnya bisa diganti di halaman ini, jadi tugasnya mengikuti lembar yang baru dibuat.
  const tugas = asal.lembar?.includes(kode) ? asal : SEMUA_TUGAS.find((t) => t.lembar?.includes(kode));
  if (!tugas) return null;
  const selesai = !!centang[tugas.id];

  function tandai() {
    ubahCentang(tugas!.id, true);
    setBarusan(true);
    setBisaUrung(true);
  }
  function urungkan() {
    ubahCentang(tugas!.id, false);
    setBisaUrung(false);
  }

  return (
    <div className="mb-3 text-sm">
      <p className="font-extrabold">{tugas.judul}</p>
      {!selesai && (tugas.lembar?.length ?? 0) > 1 && (
        <p>Tugas ini butuh {tugas.lembar?.length} lembar. Tandai kalau semuanya sudah dibuat.</p>
      )}
      <div className="mt-2 flex items-center gap-2">
        {selesai ? (
          <p role="status" className="flex min-h-11 flex-1 items-center gap-1.5 font-bold">
            <IkonCentang gambar={barusan} className="size-5 text-tautan" />
            {bisaUrung ? <Urungkan saatUrung={urungkan} /> : "Selesai"}
          </p>
        ) : (
          <Tombol onClick={tandai} className="flex-1 px-2!">
            <IkonCentang className="size-5" /> Tandai tugas selesai
          </Tombol>
        )}
        <TautanTombol href={`/alur#${posMilik(tugas.id)}`}>Ke peta</TautanTombol>
      </div>
    </div>
  );
}
