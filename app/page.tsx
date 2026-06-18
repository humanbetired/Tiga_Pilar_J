"use client";

import { useState, useRef } from "react";
import RuangSidang from "./components/RuangSidang";
import { GradientDots } from "./components/GradientDots";

interface DataSkripsi {
  judul: string;
  ringkasanUntukPrompt: string;
  namaFile: string;
  fileUrl: string;
}

export default function Home() {
  const [tahap, setTahap] = useState<"upload" | "sidang">("upload");
  const [judul, setJudul] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dataSkripsi, setDataSkripsi] = useState<DataSkripsi | null>(null);
  const inputFileRef = useRef<HTMLInputElement>(null);

  async function handleUpload() {
    if (!file || !judul.trim()) {
      setError("Judul skripsi dan file wajib diisi.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const resUpload = await fetch("/api/upload-dokumen", {
        method: "POST",
        body: formData,
      });
      const hasilUpload = await resUpload.json();

      if (!hasilUpload.sukses) {
        throw new Error(hasilUpload.error || "Gagal mengupload dokumen.");
      }

      const fileUrl = URL.createObjectURL(file);

      setDataSkripsi({
        judul,
        ringkasanUntukPrompt: hasilUpload.ringkasanUntukPrompt,
        namaFile: hasilUpload.namaFile,
        fileUrl,
      });
      setTahap("sidang");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  if (tahap === "sidang" && dataSkripsi) {
    return (
      <RuangSidang
        judul={dataSkripsi.judul}
        ringkasanUntukPrompt={dataSkripsi.ringkasanUntukPrompt}
        fileUrl={dataSkripsi.fileUrl}
      />
    );
  }

  return (
    <main
      className="noise-bg min-h-screen flex items-center justify-center px-6 py-16 relative overflow-hidden"
      style={{ background: "var(--bg-base)" }}
    >
      <GradientDots duration={25} colorCycleDuration={8} />
      <div className="max-w-md w-full relative z-10">
      <div className="max-w-md w-full backdrop-blur-lg rounded-3xl p-7">
        {/* Headline */}
          <h1
            className="text-4xl font-semibold text-center leading-tight mb-3"
            style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}
          >
            Tiga Pilar J
          </h1>
          <p
            className="text-sm text-center mb-10 leading-relaxed max-w-sm mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            Upload draft skripsimu. Penguji akan menanyai
            berdasarkan isi dokumenmu sendiri, dan mengoreksi setiap jawaban yang kurang tepat.
          </p>

          {/* Panel form */}
          <div
            className="rounded-3xl p-7 backdrop-blur-xl"
            style={{
              background: "rgba(20, 23, 26, 0.55)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
            }}
          >
            <label className="block mb-5">
              <span
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Judul Skripsi
              </span>
              <input
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Analisis Sentimen Menggunakan Naive Bayes"
                className="mt-2 w-full text-sm px-4 py-3 rounded-xl outline-none transition-all focus:ring-2"
                style={{
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "var(--text-primary)",
                }}
              />
            </label>

            <label className="block mb-6">
              <span
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                File Skripsi
              </span>

              <input
                ref={inputFileRef}
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => inputFileRef.current?.click()}
                className="mt-2 w-full text-sm px-4 py-3 rounded-xl text-left transition-all flex items-center justify-between hover:bg-white/5"
                style={{
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px dashed rgba(255, 255, 255, 0.2)",
                  color: file ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <span className="truncate">
                  {file ? file.name : "Upload file PDF"}
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="flex-shrink-0 ml-2">
                  <path
                    d="M12 4v12m0 0-4-4m4 4 4-4M5 20h14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </label>

            {error && (
              <p className="text-xs mb-4" style={{ color: "var(--danger)" }}>
                {error}
              </p>
            )}

            <button
              onClick={handleUpload}
              disabled={loading}
              className="w-full rounded-full py-3 text-sm font-semibold transition-all disabled:opacity-40 hover:scale-[1.02]"
              style={{ background: "var(--text-primary)", color: "var(--bg-base)" }}
            >
              {loading ? "Memproses dokumen..." : "Mulai Sidang"}
            </button>
          </div>

          <p
            className="text-xs text-center mt-6"
            style={{ color: "var(--text-muted)" }}
          >
            Suara penguji & input bicara berjalan langsung.
          </p>
      </div>
      </div>
    </main>
  );
}