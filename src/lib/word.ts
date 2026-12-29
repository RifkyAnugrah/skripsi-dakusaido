import { formatNip, pisahParagraf, rapikan, URUTAN_JUDUL, type DataBerkas } from "./data";
import type { Gambar, Ukur } from "./kanvas";
import type { LembarPermohonan, LembarValidasi } from "./lembar";
import { JURUSAN, prodiPenandatangan } from "./pejabat";
import { jabatanKetuaProdi, pisahMiring, prodiTercetakPermohonan, susunUraian, TINGGI_GAMBAR } from "./permohonan";
import { isianValidasi } from "./validasi";

export const JENIS_WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const NAMA_TEMPLAT = { lembar: "lembar-validasi", penilaian: "penilaian-validasi" };

const amankan = (teks: string) =>
  teks.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);

const isiTempat = (dokumen: string, isi: Record<string, string>) =>
  dokumen.replace(/\{\{(\w+)\}\}/g, (_, kunci: string) => amankan(isi[kunci] ?? ""));

/**
 * Mengisi templat Word di `public/templat`. Tiap tempat isian ditulis `{{NAMA}}` di dalamnya,
 * dan isi lainnya dibiarkan supaya bisa disesuaikan mahasiswa di Word.
 */
export async function buatWord(
  lembar: LembarValidasi | LembarPermohonan,
  data: DataBerkas,
  ukur: Ukur,
  gambar: (Gambar | undefined)[] = [],
): Promise<Blob> {
  const permohonan = lembar.jenis === "permohonan";
  const [{ strFromU8, strToU8, unzipSync, zipSync }, jawaban] = await Promise.all([
    import("fflate"),
    fetch(`/templat/${permohonan ? "permohonan-judul" : NAMA_TEMPLAT[lembar.format]}.docx`),
  ]);
  if (!jawaban.ok) throw new Error("Templat Word gagal dimuat.");
  const berkas = unzipSync(new Uint8Array(await jawaban.arrayBuffer()));
  const dokumen = "word/document.xml";
  let isi = strFromU8(berkas[dokumen]);
  if (permohonan) {
    const relasi = "word/_rels/document.xml.rels";
    isi = isiTempat(isiHalamanJudul(isi, data, ukur, gambar), isianPermohonan(lembar, data));
    let tautan = "";
    gambar.forEach((g, i) => {
      if (!g) return;
      const nama = `media/kerangka-pikir-${i + 1}.${g.jenis}`;
      berkas[`word/${nama}`] = new Uint8Array(g.byte);
      tautan += `<Relationship Id="rIdKerangka${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${nama}"/>`;
    });
    berkas[relasi] = strToU8(strFromU8(berkas[relasi]).replace("</Relationships>", `${tautan}</Relationships>`));
  } else {
    isi = isiTempat(isi, isianWordValidasi(lembar, data));
  }
  berkas[dokumen] = strToU8(isi);
  return new Blob([new Uint8Array(zipSync(berkas))], { type: JENIS_WORD });
}

function isianWordValidasi(lembar: LembarValidasi, data: DataBerkas): Record<string, string> {
  const i = isianValidasi(lembar, data);
  const [satu, dua] = lembar.validator.map(i.validator);
  return {
    JUDUL: i.judul,
    NAMA: i.nama,
    NIM: i.nim,
    PRODI: i.prodi,
    TANGGAL: i.tanggal,
    INSTRUMEN: i.instrumen.toUpperCase(),
    INSTRUMEN_KECIL: i.instrumen.toLowerCase(),
    VALIDATOR_1: satu.nama,
    NIP_1: satu.nip,
    VALIDATOR_2: dua.nama,
    NIP_2: dua.nip,
  };
}

function isianPermohonan(lembar: LembarPermohonan, d: DataBerkas): Record<string, string> {
  const pimpinan = prodiPenandatangan(d)?.pimpinan;
  return {
    NAMA: rapikan(d.nama),
    NIM: rapikan(d.nim),
    PRODI: prodiTercetakPermohonan(d),
    JURUSAN,
    ...Object.fromEntries(URUTAN_JUDUL.map((n) => [`JUDUL_${n}`, rapikan(d[`judul${n}`])])),
    PENASEHAT: rapikan(d.penasehatNama),
    NIP_PENASEHAT: formatNip(d.penasehatNip),
    JABATAN_PRODI: jabatanKetuaProdi(lembar, d),
    KETUA_PRODI: pimpinan?.nama ?? "",
    NIP_KETUA_PRODI: formatNip(pimpinan?.nip ?? ""),
  };
}

const LEBAR_TULIS = 503;
/** Batas bawah halaman Word lebih tinggi daripada di PDF, ditambah cadangan untuk paragraf penutup. */
const SELISIH_BAWAH = 62;
const TEPI_ALINEA = '<w:ind w:left="-567" w:right="969"';

/** Latar belakang bisa beberapa paragraf dan gambar butuh markah sendiri, jadi satu paragraf templat diganti utuh. */
function isiHalamanJudul(dokumen: string, d: DataBerkas, ukur: Ukur, gambar: (Gambar | undefined)[]) {
  for (const n of URUTAN_JUDUL) {
    // Ukuran halamannya sama dengan PDF, jadi pembagian paragraf dan spasinya diambil dari sana.
    const { alinea, kelipatan } = susunUraian(
      { ...d, [`judul${n}`]: rapikan(d[`judul${n}`]), [`latar${n}`]: pisahParagraf(d[`latar${n}`]).join("\n") },
      n,
      ukur,
    );
    const latar = alinea
      .map((t) => {
        const isi = pisahMiring(t)
          .map(([p, miring]) => `<w:r>${miring ? "<w:rPr><w:i/><w:iCs/></w:rPr>" : ""}<w:t xml:space="preserve">${amankan(p)}</w:t></w:r>`)
          .join("");
        return `<w:p><w:pPr><w:spacing w:line="${Math.round(240 * kelipatan)}" w:lineRule="auto"/>${TEPI_ALINEA} w:firstLine="720"/><w:jc w:val="both"/></w:pPr>${isi}</w:p>`;
      })
      .join("");
    const g = gambar[n - 1];
    dokumen = gantiParagraf(dokumen, `LATAR_${n}`, latar);
    dokumen = gantiParagraf(dokumen, `GAMBAR_${n}`, g ? markahGambar(g, n, TINGGI_GAMBAR - SELISIH_BAWAH) : "");
  }
  return dokumen;
}

const gantiParagraf = (dokumen: string, kunci: string, pengganti: string) =>
  dokumen.replace(new RegExp(`<w:p>(?:(?!</w:p>).)*\\{\\{${kunci}\\}\\}.*?</w:p>`, "s"), () => pengganti);

function markahGambar(g: Gambar, n: number, tinggi: number) {
  const skala = Math.min(LEBAR_TULIS / g.lebar, tinggi / g.tinggi);
  const emu = (piksel: number) => Math.round(piksel * skala * 12700);
  const [cx, cy] = [emu(g.lebar), emu(g.tinggi)];
  const nama = `Kerangka pikir judul ${n}`;
  return (
    `<w:p><w:pPr>${TEPI_ALINEA}/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">` +
    `<wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${100 + n}" name="${nama}" descr="${nama}"/>` +
    '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>' +
    `<pic:nvPicPr><pic:cNvPr id="${100 + n}" name="${nama}"/><pic:cNvPicPr/></pic:nvPicPr>` +
    `<pic:blipFill><a:blip r:embed="rIdKerangka${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
    "</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>"
  );
}
