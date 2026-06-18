import Groq from "groq-sdk";

let groqClient: Groq | null = null;

export function getGroqClient(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY belum diset. Tambahkan di file .env.local.");
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

export interface PesanChat {
  role: "system" | "user" | "assistant";
  content: string;
}

const MODEL = "llama-3.3-70b-versatile";

export async function tanyaPenguji(pesan: PesanChat[]): Promise<string> {
  const client = getGroqClient();

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: pesan,
    temperature: 0.6,
    max_tokens: 200,
  });

  const isi = completion.choices[0]?.message?.content;
  if (!isi) {
    throw new Error("Tidak ada respons dari model.");
  }
  return isi.trim();
}