"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface HasilVoiceOutput {
  sedangBicara: boolean;
  ucapkan: (teks: string) => void;
  hentikanUcapan: () => void;
  didukungBrowser: boolean;
}

export function useVoiceOutput(): HasilVoiceOutput {
  const [sedangBicara, setSedangBicara] = useState(false);
  const voiceIndonesiaRef = useRef<SpeechSynthesisVoice | null>(null);

  const didukungBrowser =
    typeof window !== "undefined" && "speechSynthesis" in window;

  // Daftar voice butuh waktu untuk dimuat browser, kadang async.
  // Kita simpan voice Bahasa Indonesia begitu tersedia.
  useEffect(() => {
    if (!didukungBrowser) return;

    function pilihVoiceIndonesia() {
      const voices = window.speechSynthesis.getVoices();
      const voiceId = voices.find((v) => v.lang.toLowerCase().startsWith("id"));
      if (voiceId) voiceIndonesiaRef.current = voiceId;
    }

    pilihVoiceIndonesia();
    window.speechSynthesis.onvoiceschanged = pilihVoiceIndonesia;
  }, [didukungBrowser]);

  const ucapkan = useCallback(
    (teks: string) => {
      if (!didukungBrowser || !teks.trim()) return;

      window.speechSynthesis.cancel(); // hentikan ucapan sebelumnya kalau masih jalan

      const utterance = new SpeechSynthesisUtterance(teks);
      utterance.lang = "id-ID";
      utterance.rate = 1.15; // sedikit lebih lambat, terasa lebih formal
      utterance.pitch = 0.9; // sedikit lebih rendah/berat, cocok untuk persona dosen

      if (voiceIndonesiaRef.current) {
        utterance.voice = voiceIndonesiaRef.current;
      }

      utterance.onstart = () => setSedangBicara(true);
      utterance.onend = () => setSedangBicara(false);
      utterance.onerror = () => setSedangBicara(false);

      window.speechSynthesis.speak(utterance);
    },
    [didukungBrowser]
  );

  const hentikanUcapan = useCallback(() => {
    if (!didukungBrowser) return;
    window.speechSynthesis.cancel();
    setSedangBicara(false);
  }, [didukungBrowser]);

  return { sedangBicara, ucapkan, hentikanUcapan, didukungBrowser };
}