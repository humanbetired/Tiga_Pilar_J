"use client";

import { useState, useEffect, useRef } from "react";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { useVoiceOutput } from "@/lib/useVoiceOutput";
import { AIVoiceInput } from "./AIVoiceInput";

import dynamic from "next/dynamic";

const PanelDokumen = dynamic(() => import("./PanelDokumen"), {
  ssr: false,
  loading: () => (
    <div
      className="h-full flex items-center justify-center"
      style={{ background: "var(--bg-panel)", borderRight: "1px solid var(--border-subtle)" }}
    >
      <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
        Memuat pratinjau dokumen...
      </p>
    </div>
  ),
});

interface PesanChat {
  role: "system" | "user" | "assistant";
  content: string;
}

interface Props {
  judul: string;
  ringkasanUntukPrompt: string;
  fileUrl: string;
}

const LABEL_FASE: Record<string, string> = {
  pembukaan: "Pembukaan",
  presentasi: "Presentasi",
  tanya_jawab: "Tanya Jawab",
  revisi: "Catatan Revisi",
  penutup: "Penutup",
};

export default function RuangSidang({ judul, ringkasanUntukPrompt, fileUrl }: Props) {
  const [fase, setFase] = useState("pembukaan");
  const [riwayat, setRiwayat] = useState<PesanChat[]>([]);
  const [jumlahPertanyaan, setJumlahPertanyaan] = useState(0);
  const [loading, setLoading] = useState(true);
  const [inputManual, setInputManual] = useState("");
  const bawahRef = useRef<HTMLDivElement>(null);

  const { sedangMendengarkan, teksSementara, mulaiDengarkan, hentikanDengarkan, didukungBrowser } =
    useVoiceInput((teksFinal) => {
      kirimJawaban(teksFinal);
    });
  const { sedangBicara, ucapkan } = useVoiceOutput();

  useEffect(() => {
    mulaiSidang();
  }, []);

  useEffect(() => {
    bawahRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [riwayat, teksSementara]);

  async function mulaiSidang() {
    setLoading(true);
    const res = await fetch("/api/sesi/mulai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul, ringkasanUntukPrompt }),
    });
    const data = await res.json();
    if (data.sukses) {
      setRiwayat(data.riwayat);
      setFase(data.fase);
      ucapkan(data.balasanPenguji);
    }
    setLoading(false);
  }

  async function kirimJawaban(jawabanMahasiswa: string) {
    if (!jawabanMahasiswa.trim()) return;

    setLoading(true);
    const res = await fetch("/api/sesi/jawab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul,
        ringkasanUntukPrompt,
        fase,
        riwayat,
        jawabanMahasiswa,
        jumlahPertanyaanTanyaJawab: jumlahPertanyaan,
      }),
    });
    const data = await res.json();
    if (data.sukses) {
      setRiwayat(data.riwayatBaru);
      setFase(data.fase);
      setJumlahPertanyaan(data.jumlahPertanyaanTanyaJawab);
      ucapkan(data.balasanPenguji);
    }
    setLoading(false);
    setInputManual("");
  }

  return (
    <main className="noise-bg min-h-screen flex flex-col" style={{ background: "var(--bg-base)" }}>
      {/* Header */}
      <header
        className="px-6 py-4 flex items-center justify-between flex-shrink-0"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--bg-panel-raised)", border: "1px solid var(--border-medium)" }}
          >
            <span style={{ color: "var(--accent)" }} className="text-xs font-semibold">S</span>
          </div>
          <h1
            className="text-sm font-medium truncate"
            style={{ color: "var(--text-primary)" }}
            title={judul}
          >
            {judul}
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {sedangBicara && (
            <span
              className="text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5"
              style={{
                background: "var(--bg-panel-raised)",
                border: "1px solid var(--border-medium)",
                color: "var(--text-secondary)",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "#b8e986", animation: "pulseBar 0.8s ease-in-out infinite" }}
              />
              Penguji bicara
            </span>
          )}

          <span
            className="text-xs px-3 py-1.5 rounded-full font-medium"
            style={{
              background: "var(--bg-panel-raised)",
              border: "1px solid var(--border-medium)",
              color: "var(--accent)",
            }}
          >
            {LABEL_FASE[fase] || fase}
          </span>
        </div>
      </header>

      {/* Konten utama: split panel dokumen (kiri) + sidang (kanan) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Panel dokumen, sisi kiri */}
        <div className="hidden md:block w-[420px] flex-shrink-0">
          <PanelDokumen fileUrl={fileUrl} />
        </div>

        {/* Kolom kanan: riwayat percakapan + input */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Riwayat percakapan */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-2xl mx-auto w-full flex flex-col gap-3">
              {riwayat
                .filter((p) => p.role !== "system")
                .map((pesan, idx) => (
                  <div
                    key={idx}
                    className={`pesan-masuk px-4 py-3 rounded-2xl text-sm leading-relaxed max-w-[80%] ${
                      pesan.role === "assistant" ? "self-start" : "self-end"
                    }`}
                    style={
                      pesan.role === "assistant"
                        ? {
                            background: "var(--bg-panel)",
                            border: "1px solid var(--border-subtle)",
                            color: "var(--text-primary)",
                          }
                        : {
                            background: "var(--text-primary)",
                            color: "var(--bg-base)",
                          }
                    }
                  >
                    {pesan.role === "assistant" && (
                      <div
                        className="text-[10px] uppercase tracking-wider mb-1 font-medium"
                        style={{ color: "var(--accent-dim)" }}
                      >
                        Penguji
                      </div>
                    )}
                    {pesan.content}
                  </div>
                ))}

              {teksSementara && (
                <div
                  className="px-4 py-3 rounded-2xl text-sm max-w-[80%] self-end italic"
                  style={{
                    background: "transparent",
                    border: "1px dashed var(--border-medium)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {teksSementara}
                </div>
              )}

              {loading && (
                <div className="self-start flex items-center gap-1.5 px-4 py-3">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        background: "var(--text-muted)",
                        animation: `pulseBar 1s ease-in-out infinite`,
                        animationDelay: `${i * 0.15}s`,
                      }}
                    />
                  ))}
                </div>
              )}

              <div ref={bawahRef} />
            </div>
          </div>

          {/* Input area */}
          <div
            className="px-4 py-4 flex-shrink-0"
            style={{ borderTop: "1px solid var(--border-subtle)" }}
          >
            <div className="max-w-2xl mx-auto w-full">
              {!didukungBrowser && (
                <p className="text-xs mb-2" style={{ color: "var(--danger)" }}>
                  Browser tidak mendukung input suara. Gunakan Google Chrome, atau ketik manual.
                </p>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputManual}
                  onChange={(e) => setInputManual(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && kirimJawaban(inputManual)}
                  placeholder="Ketik jawaban"
                  disabled={loading}
                  className="flex-1 text-sm px-4 py-3 rounded-full outline-none transition-colors"
                  style={{
                    background: "var(--bg-panel)",
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                />

                {didukungBrowser && (
              <AIVoiceInput
                sedangMendengarkan={sedangMendengarkan}
                onToggle={sedangMendengarkan ? hentikanDengarkan : mulaiDengarkan}
                disabled={loading}
              />
            )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}