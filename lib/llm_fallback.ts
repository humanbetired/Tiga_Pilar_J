import { tanyaPenguji, PesanChat } from "./groq_client";
import { tanyaPengujiGemini } from "./gemini_client";

/**
 * Coba Groq dulu (lebih cepat). Kalau gagal karena rate limit (429)
 * atau error lain, otomatis coba Gemini sebagai cadangan.
 */
export async function tanyaPengujiDenganFallback(pesan: PesanChat[]): Promise<{
  jawaban: string;
  providerDipakai: "groq" | "gemini";
}> {
  try {
    const jawaban = await tanyaPenguji(pesan);
    return { jawaban, providerDipakai: "groq" };
  } catch (errGroq) {
    console.warn("Groq gagal, mencoba Gemini sebagai cadangan:", errGroq);

    try {
      const jawaban = await tanyaPengujiGemini(pesan);
      return { jawaban, providerDipakai: "gemini" };
    } catch (errGemini) {
      console.error("Gemini juga gagal:", errGemini);
      throw new Error(
        "Kedua provider LLM (Groq dan Gemini) gagal merespons. Coba lagi beberapa saat."
      );
    }
  }
}