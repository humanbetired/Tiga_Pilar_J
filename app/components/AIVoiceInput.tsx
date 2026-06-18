"use client";

import { Mic, Square } from "lucide-react";
import { useState, useEffect } from "react";

interface AIVoiceInputProps {
  sedangMendengarkan: boolean;
  onToggle: () => void;
  disabled?: boolean;
  visualizerBars?: number;
}

export function AIVoiceInput({
  sedangMendengarkan,
  onToggle,
  disabled = false,
  visualizerBars = 32,
}: AIVoiceInputProps) {
  const [waktu, setWaktu] = useState(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;
    if (sedangMendengarkan) {
      intervalId = setInterval(() => setWaktu((t) => t + 1), 1000);
    } else {
      setWaktu(0);
    }
    return () => clearInterval(intervalId);
  }, [sedangMendengarkan]);

  const formatWaktu = (detik: number) => {
    const mins = Math.floor(detik / 60);
    const secs = detik % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-40"
        style={{
          backgroundColor: sedangMendengarkan ? "#C5172E" : "#B6F500",
          color: sedangMendengarkan ? "#1a1a1a" : "#0a0a0a",
        }}
        aria-label={sedangMendengarkan ? "Berhenti merekam" : "Mulai bicara"}
      >
        {sedangMendengarkan ? <Square className="w-4 h-4" fill="currentColor" /> : <Mic className="w-5 h-5" />}
      </button>

      {sedangMendengarkan && (
        <>
          <span className="font-mono text-xs" style={{ color: "var(--text-secondary)" }}>
            {formatWaktu(waktu)}
          </span>

          <div className="h-4 flex items-center justify-center gap-0.5" style={{ width: "180px" }}>
            {[...Array(visualizerBars)].map((_, i) => (
              <div
                key={i}
                className="w-0.5 rounded-full transition-all duration-300"
                style={{
                  background: "#B6F500",
                  height: isClient ? `${20 + Math.random() * 80}%` : "10%",
                  animation: "pulseBar 0.9s ease-in-out infinite",
                  animationDelay: `${i * 0.04}s`,
                }}
              />
            ))}
          </div>

          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Sedang mendengarkan...
          </p>
        </>
      )}
    </div>
  );
}