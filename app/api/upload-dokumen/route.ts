import { NextRequest, NextResponse } from "next/server";
import { ekstrakDokumen, buatRingkasanUntukPrompt } from "@/lib/ekstrak_dokumen";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Tidak ada file yang diupload." }, { status: 400 });
    }

    const ukuranMaksMb = 15;
    if (file.size > ukuranMaksMb * 1024 * 1024) {
      return NextResponse.json({ error: `Ukuran file maksimal ${ukuranMaksMb}MB.` }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const hasil = await ekstrakDokumen(buffer, file.name);
    const ringkasanUntukPrompt = buatRingkasanUntukPrompt(hasil.teksLengkap);

    return NextResponse.json({
      sukses: true,
      namaFile: hasil.namaFile,
      tipeFile: hasil.tipeFile,
      jumlahKarakter: hasil.jumlahKarakter,
      teksLengkap: hasil.teksLengkap,
      ringkasanUntukPrompt,
    });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal memproses dokumen.";
    return NextResponse.json({ error: pesan }, { status: 500 });
  }
}