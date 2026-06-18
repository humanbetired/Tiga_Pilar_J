import { GoogleGenerativeAI } from "@google/generative-ai";
import { PesanChat } from "./groq_client";

let geminiClient: GoogleGenerativeAI | null = null;

function getGeminiClient(): GoogleGenerativeAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY belum diset. Tambahkan di file .env.local.");
    }
    geminiClient = new GoogleGenerativeAI(apiKey);
  }
  return geminiClient;
}

/**
 * Gemini punya format pesan berbeda dari Groq/OpenAI (tidak ada role "system"
 * terpisah, dan history-nya pakai format "contents" dengan role "user"/"model").
 * Fungsi ini mengonversi format PesanChat kita ke format yang Gemini mengerti.
 */
export async function tanyaPengujiGemini(pesan: PesanChat[]): Promise<string> {
  const client = getGeminiClient();

  const systemPrompt = pesan.find((p) => p.role === "system")?.content || "";
  const riwayatTanpaSystem = pesan.filter((p) => p.role !== "system");

  const model = client.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: systemPrompt,
  });

    // Gemini mewajibkan history dimulai dengan role "user". Di alur sidang kita,
    // penguji (assistant) selalu bicara duluan (sambutan pembukaan), jadi kita
    // buang pesan-pesan di awal yang masih berperan "assistant" sebelum user
    // pertama kali bicara, supaya history yang dikirim ke Gemini valid.
    const riwayatSebelumTerakhir = riwayatTanpaSystem.slice(0, -1);
    const indexUserPertama = riwayatSebelumTerakhir.findIndex((p) => p.role === "user");
    const riwayatValid =
    indexUserPertama === -1 ? [] : riwayatSebelumTerakhir.slice(indexUserPertama);

    const history = riwayatValid.map((p) => ({
    role: p.role === "assistant" ? "model" : "user",
    parts: [{ text: p.content }],
    }));

  const pesanTerakhir = riwayatTanpaSystem[riwayatTanpaSystem.length - 1];

  const chat = model.startChat({ history });
  const result = await chat.sendMessage(pesanTerakhir.content);
  const teks = result.response.text();

  if (!teks) {
    throw new Error("Tidak ada respons dari Gemini.");
  }
  return teks.trim();
}