// lib/ekstrak-dokumen.ts
import JSZip from "jszip";
import { parseStringPromise } from "xml2js";

export interface HasilEkstraksi {
  namaFile: string;
  tipeFile: "pdf" | "docx" | "pptx";
  teksLengkap: string;
  jumlahKarakter: number;
}

export async function ekstrakDokumen(
  buffer: Buffer,
  namaFile: string
): Promise<HasilEkstraksi> {
  const ekstensi = namaFile.toLowerCase().split(".").pop();

  let teksLengkap = "";
  let tipeFile: HasilEkstraksi["tipeFile"];

  if (ekstensi === "pdf") {
    tipeFile = "pdf";
    teksLengkap = await ekstrakPdf(buffer);
  } else if (ekstensi === "docx") {
    tipeFile = "docx";
    teksLengkap = await ekstrakDocx(buffer);
  } else if (ekstensi === "pptx") {
    tipeFile = "pptx";
    teksLengkap = await ekstrakPptx(buffer);
  } else {
    throw new Error(
      `Format file .${ekstensi} tidak didukung. Gunakan PDF, DOCX, atau PPTX.`
    );
  }

  teksLengkap = teksLengkap.replace(/\n{3,}/g, "\n\n").trim();

  if (teksLengkap.length < 50) {
    throw new Error(
      "Teks yang diekstrak terlalu sedikit. Pastikan file bukan hasil scan gambar tanpa teks asli."
    );
  }

  return {
    namaFile,
    tipeFile,
    teksLengkap,
    jumlahKarakter: teksLengkap.length,
  };
}

async function ekstrakPdf(buffer: Buffer): Promise<string> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  const hasil = await parser.getText();
  return hasil.text;
}

async function ekstrakDocx(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const hasil = await mammoth.extractRawText({ buffer });
  return hasil.value;
}

async function ekstrakPptx(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const namaSlide = Object.keys(zip.files)
    .filter((nama) => /^ppt\/slides\/slide\d+\.xml$/.test(nama))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)\.xml/)?.[1] || "0");
      const numB = parseInt(b.match(/slide(\d+)\.xml/)?.[1] || "0");
      return numA - numB;
    });

  const teksPerSlide: string[] = [];

  for (let i = 0; i < namaSlide.length; i++) {
    const xmlContent = await zip.files[namaSlide[i]].async("string");
    const parsed = await parseStringPromise(xmlContent);
    const teksSlide = ekstrakTeksDariXmlSlide(parsed);
    teksPerSlide.push(`[Slide ${i + 1}]\n${teksSlide}`);
  }

  return teksPerSlide.join("\n\n");
}

function ekstrakTeksDariXmlSlide(node: unknown): string {
  const potongan: string[] = [];

  function jelajahi(obj: unknown) {
    if (!obj || typeof obj !== "object") return;

    if (Array.isArray(obj)) {
      for (const item of obj) jelajahi(item);
      return;
    }

    const record = obj as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (key === "a:t") {
        const val = record[key];
        if (Array.isArray(val)) {
          for (const v of val) {
            if (typeof v === "string") potongan.push(v);
          }
        }
      } else {
        jelajahi(record[key]);
      }
    }
  }

  jelajahi(node);
  return potongan.join(" ");
}

export function buatRingkasanUntukPrompt(
  teksLengkap: string,
  maxKarakter = 12000
): string {
  if (teksLengkap.length <= maxKarakter) return teksLengkap;

  const bagianAwal = teksLengkap.slice(0, maxKarakter * 0.6);
  const bagianAkhir = teksLengkap.slice(-(maxKarakter * 0.4));

  return `${bagianAwal}\n\n[...bagian tengah dipotong karena terlalu panjang...]\n\n${bagianAkhir}`;
}