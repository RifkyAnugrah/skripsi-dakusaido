import type { Zippable } from "fflate";
import {
  halamanAkhir,
  halamanAwal,
  hurufSubbab,
  ROMAWI,
  subbabIkut,
  type Fase,
  type Halaman,
  type Kerangka,
  type KodeJenis,
} from "./format-skripsi";

/**
 * Membuat berkas Word kerangka proposal atau skripsi dari nol: hanya judul halaman, bab, dan subbab,
 * dengan badan teks kosong. Tata letaknya mengikuti Panduan Tugas Akhir UNM 2025 bagian 5.2.
 */
export type MasukanFormat = {
  fase: Fase;
  jenis: KodeJenis;
  kerangka: Kerangka;
  judul: string;
  judulInggris: string;
  nama: string;
  nim: string;
  /** Nama lengkap program studi. */
  prodi: string;
  jurusan: string;
  fakultas: string;
  gelar: string;
  /** "Desember 2026" untuk proposal, "2026" untuk skripsi. */
  waktu: string;
  logo?: { byte: Uint8Array; lebar: number; tinggi: number; jenis: "jpeg" | "png" };
};

const CM = 567;
const HALAMAN = { lebar: 11906, tinggi: 16838 };
const MARGIN = { atas: 4 * CM, kiri: 4 * CM, bawah: 3 * CM, kanan: 3 * CM, kepala: 2 * CM, kaki: 1.5 * CM };
const LEBAR_TULIS = HALAMAN.lebar - MARGIN.kiri - MARGIN.kanan;
const JOROK = 720;

const NS =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const KEPALA_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

const amankan = (t: string) =>
  t.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);
const rapikan = (t: string) => t.replace(/\s+/g, " ").trim();

type GayaRun = { tebal?: boolean; miring?: boolean; ukuran?: number };

function run(teks: string, g: GayaRun = {}) {
  const rPr =
    (g.tebal ? "<w:b/><w:bCs/>" : "") +
    (g.miring ? "<w:i/><w:iCs/>" : "") +
    (g.ukuran ? `<w:sz w:val="${g.ukuran * 2}"/><w:szCs w:val="${g.ukuran * 2}"/>` : "");
  return `<w:r>${rPr && `<w:rPr>${rPr}</w:rPr>`}<w:t xml:space="preserve">${amankan(teks)}</w:t></w:r>`;
}

const paragraf = (isi = "", gaya?: string, tambahan = "") =>
  `<w:p>${gaya || tambahan ? `<w:pPr>${gaya ? `<w:pStyle w:val="${gaya}"/>` : ""}${tambahan}</w:pPr>` : ""}${isi}</w:p>`;

/** Paragraf kosong tempat mahasiswa mulai mengetik. */
const kosong = (gaya?: string) => paragraf("", gaya);

const judulHalaman = (judul: string, halamanBaru: boolean) =>
  paragraf(run(judul), "Heading1", halamanBaru ? "<w:pageBreakBefore/>" : "");

function field(instruksi: string, petunjuk: string, gaya?: string) {
  return paragraf(
    '<w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r>' +
      `<w:r><w:instrText xml:space="preserve"> ${amankan(instruksi)} </w:instrText></w:r>` +
      '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' +
      run(petunjuk, { miring: true }) +
      '<w:r><w:fldChar w:fldCharType="end"/></w:r>',
    gaya,
  );
}

const PETUNJUK_FIELD = "Klik kanan lalu pilih Update Field untuk memperbarui daftar ini.";

/** Isi tiap halaman di luar bab, sesudah judul halamannya. */
function isiHalaman(h: Halaman): string {
  switch (h.kode) {
    case "daftar-isi":
      return field('TOC \\o "1-3" \\h \\z \\u', PETUNJUK_FIELD, "TOC1");
    case "daftar-tabel":
      return field('TOC \\h \\z \\c "Tabel"', PETUNJUK_FIELD, "TableofFigures");
    case "daftar-gambar":
      return field('TOC \\h \\z \\c "Gambar"', PETUNJUK_FIELD, "TableofFigures");
    case "abstrak":
    case "abstract":
      return kosong("Abstrak");
    case "pustaka":
      return kosong("Bibliography");
    default:
      return kosong();
  }
}

const EMU_PER_CM = 360000;

function logo(m: MasukanFormat) {
  if (!m.logo) return paragraf(run("[Logo UNM]"), "Sampul");
  const lebar = 3 * EMU_PER_CM;
  const tinggi = Math.round((lebar * m.logo.tinggi) / m.logo.lebar);
  return paragraf(
    '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">' +
      `<wp:extent cx="${lebar}" cy="${tinggi}"/><wp:docPr id="1" name="Logo UNM" descr="Logo Universitas Negeri Makassar"/>` +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>' +
      '<pic:nvPicPr><pic:cNvPr id="1" name="Logo UNM"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${lebar}" cy="${tinggi}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
      "</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>",
    "Sampul",
  );
}

const baris = (teks: string, g: GayaRun, sebelum = 0) =>
  paragraf(run(teks, g), "Sampul", sebelum ? `<w:spacing w:before="${sebelum}"/>` : "");

/** Sampul proposal, sampul luar skripsi, dan halaman judul skripsi. */
function sampul(m: MasukanFormat, jenis: "proposal" | "luar" | "judul") {
  const skripsi = jenis !== "proposal";
  const besarJudul = skripsi ? 14 : 12;
  // Jarak antarblok supaya isi sampul terbagi rata di halaman; halaman judul memuat satu kalimat lagi.
  const [jarakJudul, jarakLogo, jarakNama, jarakInstitusi] = jenis === "judul" ? [960, 1200, 1200, 2160] : [1200, 1440, 1440, 2880];
  const bagian = [
    baris(skripsi ? "SKRIPSI" : "PROPOSAL PENELITIAN", { tebal: true, ukuran: skripsi ? 16 : 14 }),
    baris(rapikan(m.judul).toUpperCase() || "JUDUL PENELITIAN", { tebal: true, ukuran: besarJudul }, jarakJudul),
  ];
  if (!skripsi && rapikan(m.judulInggris)) bagian.push(baris(rapikan(m.judulInggris), { miring: true }, 240));
  if (jenis === "judul")
    bagian.push(
      baris(
        `Diajukan kepada Program Studi ${m.prodi} Fakultas ${m.fakultas} Universitas Negeri Makassar untuk Memenuhi Salah Satu Syarat Memperoleh Gelar ${rapikan(m.gelar) || "Sarjana"}`,
        { tebal: true, miring: true },
        360,
      ),
    );
  bagian.push(paragraf("", "Sampul", `<w:spacing w:before="${jarakLogo}"/>`), logo(m));
  const ukuranNama = skripsi ? 14 : 12;
  bagian.push(
    baris(rapikan(m.nama).toUpperCase() || "NAMA LENGKAP", { tebal: true, ukuran: ukuranNama }, jarakNama),
    baris(rapikan(m.nim) ? `NIM ${rapikan(m.nim)}` : "NIM", { tebal: true, ukuran: ukuranNama }),
    baris(`PROGRAM STUDI ${m.prodi}`.toUpperCase(), { tebal: true }, jarakInstitusi),
    baris(`JURUSAN ${m.jurusan}`.toUpperCase(), { tebal: true }),
    baris(`FAKULTAS ${m.fakultas}`.toUpperCase(), { tebal: true }),
    baris("UNIVERSITAS NEGERI MAKASSAR", { tebal: true }),
    baris(rapikan(m.waktu).toUpperCase(), { tebal: true }),
  );
  return bagian.join("");
}

type Bingkai = {
  /** Nomor halaman di kepala halaman biasa (kanan atas). */
  nomorAtas?: boolean;
  /** Nomor halaman di kaki halaman biasa (tengah bawah). */
  nomorBawah?: boolean;
  /** Halaman pertama section beda: nomornya di tengah bawah, atau tidak ada. */
  halamanPertama?: "nomor-bawah" | "kosong";
  format?: "lowerRoman" | "decimal";
  mulai?: number;
};

function sectPr(b: Bingkai) {
  const ref = (jenis: "header" | "footer", letak: "default" | "first", nomor: boolean) =>
    `<w:${jenis}Reference w:type="${letak}" r:id="rId${jenis === "header" ? "Kepala" : "Kaki"}${nomor ? "Nomor" : "Kosong"}"/>`;
  return (
    "<w:sectPr>" +
    ref("header", "default", !!b.nomorAtas) +
    ref("footer", "default", !!b.nomorBawah) +
    (b.halamanPertama ? ref("header", "first", false) + ref("footer", "first", b.halamanPertama === "nomor-bawah") : "") +
    '<w:type w:val="nextPage"/>' +
    `<w:pgSz w:w="${HALAMAN.lebar}" w:h="${HALAMAN.tinggi}"/>` +
    `<w:pgMar w:top="${MARGIN.atas}" w:right="${MARGIN.kanan}" w:bottom="${MARGIN.bawah}" w:left="${MARGIN.kiri}" w:header="${MARGIN.kepala}" w:footer="${MARGIN.kaki}" w:gutter="0"/>` +
    (b.format ? `<w:pgNumType w:fmt="${b.format}"${b.mulai ? ` w:start="${b.mulai}"` : ""}/>` : "") +
    (b.halamanPertama ? "<w:titlePg/>" : "") +
    "</w:sectPr>"
  );
}

/** Tanda akhir section diletakkan di paragraf terakhirnya; section terakhir di ujung badan dokumen. */
function susunSection(daftar: { isi: string; bingkai: Bingkai }[]) {
  return daftar
    .map(({ isi, bingkai }, i) => {
      if (i === daftar.length - 1) return isi + sectPr(bingkai);
      return isi + paragraf("", undefined, sectPr(bingkai));
    })
    .join("");
}

const BINGKAI_BAB = (pertama: boolean): Bingkai => ({
  nomorAtas: true,
  halamanPertama: "nomor-bawah",
  format: "decimal",
  ...(pertama && { mulai: 1 }),
});

export function isiDokumen(m: MasukanFormat): string {
  const pilih = (h: Halaman) => !h.opsional || m.kerangka.halaman[h.kode] !== false;
  const section: { isi: string; bingkai: Bingkai }[] = [];

  // Bagian awal: angka romawi kecil di tengah bawah, halaman pertamanya (sampul/halaman judul) tanpa nomor.
  const awal = halamanAwal(m.fase).filter(pilih);
  let isiAwal = "";
  for (const h of awal) {
    if (h.kode === "sampul-luar") {
      section.push({ isi: sampul(m, "luar"), bingkai: {} });
    } else if (h.kode === "sampul") {
      isiAwal += sampul(m, "proposal");
    } else if (h.kode === "halaman-judul") {
      isiAwal += sampul(m, "judul");
    } else {
      isiAwal += judulHalaman(h.judul, true) + isiHalaman(h);
    }
  }
  section.push({
    isi: isiAwal,
    bingkai: { nomorBawah: true, halamanPertama: "kosong", format: "lowerRoman", mulai: 1 },
  });

  // Bab: angka arab mulai dari 1 di BAB I; kanan atas, kecuali halaman pertama bab di tengah bawah.
  m.kerangka.bab.forEach((bab, i) => {
    let isi = paragraf(
      run(`BAB ${ROMAWI[i]}`) + "<w:r><w:br/></w:r>" + run(rapikan(bab.judul).toUpperCase()),
      "Heading1",
    );
    const sub = subbabIkut(bab);
    if (sub.length === 0) isi += kosong();
    sub.forEach((s, j) => {
      isi += paragraf(run(`${hurufSubbab(j)}. ${rapikan(s.judul)}`), "Heading2") + kosong();
      s.anak.forEach((a, k) => {
        isi += paragraf(run(`${k + 1}. ${rapikan(a.judul)}`), "Heading3") + kosong();
      });
    });
    section.push({ isi, bingkai: BINGKAI_BAB(i === 0) });
  });

  for (const h of halamanAkhir(m.fase, m.jenis).filter(pilih))
    section.push({ isi: judulHalaman(h.judul, false) + isiHalaman(h), bingkai: BINGKAI_BAB(false) });

  return `${KEPALA_XML}<w:document ${NS}><w:body>${susunSection(section)}</w:body></w:document>`;
}

const tab = `<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${LEBAR_TULIS}"/></w:tabs>`;

const GAYA = `${KEPALA_XML}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="id-ID" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:firstLine="${JOROK}"/><w:jc w:val="both"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:after="480" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:bCs/><w:caps/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="240"/><w:ind w:left="426" w:hanging="426"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:bCs/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="120"/><w:ind w:left="852" w:hanging="426"/><w:jc w:val="left"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:bCs/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Sampul"><w:name w:val="Sampul"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Abstrak"><w:name w:val="Abstrak"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Bibliography"><w:name w:val="Bibliography"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="240" w:line="240" w:lineRule="auto"/><w:ind w:left="${JOROK}" w:hanging="${JOROK}"/><w:jc w:val="left"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="120" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC1"><w:name w:val="toc 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr>${tab}<w:ind w:firstLine="0"/><w:jc w:val="left"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC2"><w:name w:val="toc 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr>${tab}<w:ind w:left="426" w:firstLine="0"/><w:jc w:val="left"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC3"><w:name w:val="toc 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr>${tab}<w:ind w:left="852" w:firstLine="0"/><w:jc w:val="left"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="TableofFigures"><w:name w:val="table of figures"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr>${tab}<w:ind w:firstLine="0"/><w:jc w:val="left"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Header"><w:name w:val="header"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/></w:pPr></w:style>
</w:styles>`;

const PENGATURAN = `${KEPALA_XML}<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:updateFields w:val="true"/><w:defaultTabStop w:val="${JOROK}"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;

const nomorHalaman = (letak: "right" | "center") =>
  `<w:p><w:pPr><w:pStyle w:val="${letak === "right" ? "Header" : "Footer"}"/><w:jc w:val="${letak}"/></w:pPr><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p>`;

const bagianKepala = (tag: "hdr" | "ftr", isi: string) =>
  `${KEPALA_XML}<w:${tag} xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${isi}</w:${tag}>`;

const REL_JENIS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

export async function buatWordFormat(m: MasukanFormat): Promise<Blob> {
  const { strToU8, zipSync } = await import("fflate");
  return new Blob([new Uint8Array(zipSync(berkasFormat(m, strToU8)))], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

/** Isi arsip .docx; dipisah dari `buatWordFormat` supaya bisa diuji tanpa browser. */
export function berkasFormat(m: MasukanFormat, keU8: (t: string) => Uint8Array): Zippable {
  const logoJenis = m.logo?.jenis ?? "jpeg";
  const logoNama = `media/logo-unm.${logoJenis === "png" ? "png" : "jpg"}`;
  const relasi =
    `${KEPALA_XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rIdGaya" Type="${REL_JENIS}/styles" Target="styles.xml"/>` +
    `<Relationship Id="rIdAtur" Type="${REL_JENIS}/settings" Target="settings.xml"/>` +
    `<Relationship Id="rIdKepalaKosong" Type="${REL_JENIS}/header" Target="header1.xml"/>` +
    `<Relationship Id="rIdKepalaNomor" Type="${REL_JENIS}/header" Target="header2.xml"/>` +
    `<Relationship Id="rIdKakiKosong" Type="${REL_JENIS}/footer" Target="footer1.xml"/>` +
    `<Relationship Id="rIdKakiNomor" Type="${REL_JENIS}/footer" Target="footer2.xml"/>` +
    (m.logo ? `<Relationship Id="rIdLogo" Type="${REL_JENIS}/image" Target="${logoNama}"/>` : "") +
    "</Relationships>";
  const tipe =
    `${KEPALA_XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Default Extension="jpg" ContentType="image/jpeg"/>' +
    '<Default Extension="png" ContentType="image/png"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
    [1, 2].map((n) => `<Override PartName="/word/header${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>`).join("") +
    [1, 2].map((n) => `<Override PartName="/word/footer${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>`).join("") +
    "</Types>";
  const berkas: Zippable = {
    "[Content_Types].xml": keU8(tipe),
    "_rels/.rels": keU8(
      `${KEPALA_XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL_JENIS}/officeDocument" Target="word/document.xml"/></Relationships>`,
    ),
    "word/document.xml": keU8(isiDokumen(m)),
    "word/styles.xml": keU8(GAYA),
    "word/settings.xml": keU8(PENGATURAN),
    "word/header1.xml": keU8(bagianKepala("hdr", "<w:p/>")),
    "word/header2.xml": keU8(bagianKepala("hdr", nomorHalaman("right"))),
    "word/footer1.xml": keU8(bagianKepala("ftr", "<w:p/>")),
    "word/footer2.xml": keU8(bagianKepala("ftr", nomorHalaman("center"))),
    "word/_rels/document.xml.rels": keU8(relasi),
  };
  if (m.logo) berkas[`word/${logoNama}`] = m.logo.byte;
  return berkas;
}
