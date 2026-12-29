"use client";

import { useState } from "react";

type Potongan = { teks: string; berubah: boolean };

/** Bagian baris yang berbeda dari sebelumnya, dilebarkan sampai kata utuh. */
function bandingkan(lama: string, baru: string): Potongan[] {
  if (lama === baru) return [{ teks: baru, berubah: false }];
  const pendek = Math.min(lama.length, baru.length);
  let a = 0;
  while (a < pendek && lama[a] === baru[a]) a++;
  let z = 0;
  while (z < pendek - a && lama[lama.length - 1 - z] === baru[baru.length - 1 - z]) z++;
  let akhir = baru.length - z;
  while (a > 0 && /\S/.test(baru[a - 1])) a--;
  while (akhir < baru.length && /\S/.test(baru[akhir])) akhir++;
  return [
    { teks: baru.slice(0, a), berubah: false },
    { teks: baru.slice(a, akhir), berubah: true },
    { teks: baru.slice(akhir), berubah: false },
  ];
}

function susun(lama: string, baru: string): Potongan[] {
  const [barisLama, barisBaru] = [lama.split("\n"), baru.split("\n")];
  if (barisLama.length !== barisBaru.length) return bandingkan(lama, baru);
  return barisBaru.flatMap((b, i) => [
    ...bandingkan(barisLama[i], b),
    { teks: i < barisBaru.length - 1 ? "\n" : "", berubah: false },
  ]);
}

/**
 * Lapisan di belakang kotak pesan: teksnya tembus pandang, hanya bagian yang baru berubah yang diberi warna.
 * Tidak menyorot bila `kunci` berganti (pesannya memang lain) atau saat pengguna menyunting sendiri.
 */
export function SorotPesan({ pesan, kunci, disunting }: { pesan: string; kunci: string; disunting: boolean }) {
  const [lama, setLama] = useState({ pesan, kunci });
  const [sorot, setSorot] = useState<{ potongan: Potongan[]; urut: number }>({ potongan: [], urut: 0 });
  if (lama.pesan !== pesan || lama.kunci !== kunci) {
    setLama({ pesan, kunci });
    const perlu = lama.kunci === kunci && !disunting;
    setSorot({ potongan: perlu ? susun(lama.pesan, pesan) : [], urut: sorot.urut + 1 });
  }
  return sorot.potongan.map((p, i) =>
    p.berubah ? (
      <mark key={`${sorot.urut}-${i}`} className="sorot-pesan">
        {p.teks}
      </mark>
    ) : (
      p.teks
    ),
  );
}
