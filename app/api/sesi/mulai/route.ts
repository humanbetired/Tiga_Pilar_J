// app/api/sesi/mulai/route.ts
import { NextRequest, NextResponse } from "next/server";
import { buatSystemPrompt } from "@/lib/persona_penguji";
import { tanyaPengujiDenganFallback } from "@/lib/llm_fallback";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { judul, ringkasanUntukPrompt } = await req.json();

    if (!judul || !ringkasanUntukPrompt) {
      return NextResponse.json({ error: "Data skripsi wajib disertakan." }, { status: 400 });
    }

    const konteks = { judul, ringkasanIsi: ringkasanUntukPrompt };
    const systemPrompt = buatSystemPrompt(konteks, "pembukaan");

    const { jawaban: balasanPembukaan, providerDipakai } = await tanyaPengujiDenganFallback([
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: "[SISTEM: Mahasiswa baru memasuki ruang sidang. Mulai sidang dengan sambutan pembukaan resmi.]",
      },
    ]);

    console.log("Provider yang dipakai:", providerDipakai);

    return NextResponse.json({
      sukses: true,
      fase: "pembukaan",
      balasanPenguji: balasanPembukaan,
      riwayat: [{ role: "assistant", content: balasanPembukaan }],
    });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal memulai sesi sidang.";
    return NextResponse.json({ error: pesan }, { status: 500 });
  }
}