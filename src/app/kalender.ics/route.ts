import { susunAcara, tulisIcs } from "@/lib/acara";
import { ambilLibur } from "@/lib/libur";

/** Jadwal semester dan libur kampus untuk dilanggani lewat Google Calendar. */
export async function GET() {
  return new Response(tulisIcs(susunAcara(await ambilLibur())), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}
