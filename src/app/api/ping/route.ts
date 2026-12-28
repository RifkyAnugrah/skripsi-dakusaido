import { createHash, timingSafeEqual } from "node:crypto";

const BATAS_TUNGGU = 10_000;
const sidik = (teks: string) => createHash("sha256").update(teks).digest();

/** Dibandingkan lewat sidiknya supaya lamanya pemeriksaan tidak membocorkan isi rahasia. */
function diizinkan(request: Request): boolean {
  const rahasia = process.env.CRON_SECRET;
  const kiriman = request.headers.get("authorization");
  return Boolean(rahasia && kiriman) && timingSafeEqual(sidik(kiriman!), sidik(`Bearer ${rahasia}`));
}

const balas = (status: number) =>
  Response.json({ ok: status === 200 }, { status, headers: { "Cache-Control": "no-store" } });

/** Dipanggil jadwal di vercel.json supaya proyek Supabase gratis tidak dijeda karena sepi. */
export async function GET(request: Request) {
  if (!diizinkan(request)) return balas(401);
  try {
    const jawaban = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/keepalive_ping`, {
      method: "POST",
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
        "Content-Type": "application/json",
      },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(BATAS_TUNGGU),
    });
    const jam: unknown = jawaban.ok ? await jawaban.json() : null;
    return balas(typeof jam === "string" && !Number.isNaN(Date.parse(jam)) ? 200 : 503);
  } catch {
    return balas(503);
  }
}
