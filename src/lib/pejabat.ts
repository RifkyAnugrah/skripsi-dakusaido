/**
 * Data pejabat yang tercetak di lembar. Jika ada pergantian ketua jurusan atau pimpinan prodi,
 * cukup ubah berkas ini. Sebutan jabatannya diatur per lembar di `lembar.ts`.
 */
export type Pejabat = { nama: string; nip: string };

export const JURUSAN = "Teknik Informatika dan Komputer";
export const FAKULTAS = "Teknik";

export const KETUA_JURUSAN: Pejabat = {
  nama: "Dr. Ir. Abdul Muis Mappalotteng, S.Pd., M.Pd., M.T., IPM.",
  nip: "196910181994031001",
};

export type KodeProdi = "ptik" | "tekom";

export const PRODI: Record<
  KodeProdi,
  { nama: string; namaTandaTangan: string; pimpinan: Pejabat }
> = {
  ptik: {
    nama: "Pendidikan Teknik Informatika dan Komputer",
    namaTandaTangan: "Pend. Teknik Informatika dan Komputer",
    pimpinan: { nama: "Fathahillah, S.Pd., M.Eng.", nip: "198603262015041001" },
  },
  tekom: {
    nama: "Teknik Komputer",
    namaTandaTangan: "Teknik Komputer",
    pimpinan: { nama: "Abdul Rahman Patta, S.Kom., M.T., Ph.D.", nip: "198212152015041001" },
  },
};

/** Prodi yang pimpinannya menandatangani lembar: pilihan pengguna, atau prodi mahasiswanya. */
export const prodiPenandatangan = (d: { prodi: KodeProdi | ""; ketuaProdi: KodeProdi | "" }) => {
  const kode = d.ketuaProdi || d.prodi;
  return kode ? PRODI[kode] : undefined;
};

export const PILIHAN_KETUA_PRODI = Object.entries(PRODI).map(
  ([kode, p]) => [kode as KodeProdi, `${p.nama}: ${p.pimpinan.nama}`] as const,
);

export const PILIHAN_PRODI = Object.entries(PRODI).map(([kode, p]) => [kode as KodeProdi, p.nama] as const);
