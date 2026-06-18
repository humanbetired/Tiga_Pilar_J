import { NextRequest, NextResponse } from "next/server";
import { buatSystemPrompt, FaseSidang } from "@/lib/persona_penguji";
import { PesanChat } from "@/lib/groq_client";
import { tanyaPengujiDenganFallback } from "@/lib/llm_fallback";
import { BATAS_PERTANYAAN_TANYA_JAWAB } from "@/lib/sesi";

export const runtime = "nodejs";
export const maxDuration = 30;

interface BodyRequest {
  judul: string;
  ringkasanUntukPrompt: string;
  fase: FaseSidang;
  riwayat: PesanChat[];
  jawabanMahasiswa: string;
  jumlahPertanyaanTanyaJawab: number;
}

export async function POST(req: NextRequest) {
  try {
    const body: BodyRequest = await req.json();
    const { judul, ringkasanUntukPrompt, fase, riwayat, jawabanMahasiswa, jumlahPertanyaanTanyaJawab } = body;

    if (!judul || !ringkasanUntukPrompt || !fase || !jawabanMahasiswa) {
      return NextResponse.json({ error: "Data tidak lengkap." }, { status: 400 });
    }

    const konteks = { judul, ringkasanIsi: ringkasanUntukPrompt };

    let faseAktif: FaseSidang = fase;
    let jumlahPertanyaanBaru = jumlahPertanyaanTanyaJawab;

    const isyaratSelesaiPresentasi =
      fase === "presentasi" && /selesai|demikian presentasi|itu saja presentasi/i.test(jawabanMahasiswa);

    if (isyaratSelesaiPresentasi) {
      faseAktif = "tanya_jawab";
    }

    if (fase === "tanya_jawab") {
      jumlahPertanyaanBaru += 1;
      if (jumlahPertanyaanBaru >= BATAS_PERTANYAAN_TANYA_JAWAB) {
        faseAktif = "revisi";
      }
    }

    const systemPrompt = buatSystemPrompt(konteks, faseAktif);

    const pesanLengkap: PesanChat[] = [
      { role: "system", content: systemPrompt },
      ...riwayat,
      { role: "user", content: jawabanMahasiswa },
    ];

    const { jawaban: balasanPenguji, providerDipakai } = await tanyaPengujiDenganFallback(pesanLengkap);

    console.log("Provider yang dipakai (jawab):", providerDipakai);

    return NextResponse.json({
      sukses: true,
      fase: faseAktif,
      balasanPenguji,
      jumlahPertanyaanTanyaJawab: jumlahPertanyaanBaru,
      riwayatBaru: [
        ...riwayat,
        { role: "user", content: jawabanMahasiswa },
        { role: "assistant", content: balasanPenguji },
      ],
    });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal memproses jawaban.";
    return NextResponse.json({ error: pesan }, { status: 500 });
  }
}