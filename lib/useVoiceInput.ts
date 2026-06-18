"use client";

import { useRef, useState, useCallback } from "react";

interface HasilVoiceInput {
  sedangMendengarkan: boolean;
  teksSementara: string;
  mulaiDengarkan: () => void;
  hentikanDengarkan: () => void;
  didukungBrowser: boolean;
}

const DURASI_DIAM_SEBELUM_BERHENTI_MS = 4000; 
export function useVoiceInput(
  onHasilFinal: (teks: string) => void
): HasilVoiceInput {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const timerDiamRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sedangMendengarkan, setSedangMendengarkan] = useState(false);
  const [teksSementara, setTeksSementara] = useState("");

  const didukungBrowser =
    typeof window !== "undefined" &&
    (!!window.SpeechRecognition || !!window.webkitSpeechRecognition);

  const resetTimerDiam = useCallback(() => {
    if (timerDiamRef.current) {
      clearTimeout(timerDiamRef.current);
    }
    timerDiamRef.current = setTimeout(() => {
      recognitionRef.current?.stop();
    }, DURASI_DIAM_SEBELUM_BERHENTI_MS);
  }, []);

  const mulaiDengarkan = useCallback(() => {
    if (!didukungBrowser) return;

    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionClass();

    recognition.lang = "id-ID";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let teksFinal = "";
      let teksInterim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transkrip = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          teksFinal += transkrip;
        } else {
          teksInterim += transkrip;
        }
      }
      resetTimerDiam();

      if (teksFinal) {
        onHasilFinal(teksFinal.trim());
        setTeksSementara("");
      } else {
        setTeksSementara(teksInterim);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      setSedangMendengarkan(false);
    };

    recognition.onend = () => {
      setSedangMendengarkan(false);
      if (timerDiamRef.current) {
        clearTimeout(timerDiamRef.current);
        timerDiamRef.current = null;
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setSedangMendengarkan(true);
    resetTimerDiam();
  }, [didukungBrowser, onHasilFinal, resetTimerDiam]);

  const hentikanDengarkan = useCallback(() => {
    recognitionRef.current?.stop();
    setSedangMendengarkan(false);
    if (timerDiamRef.current) {
      clearTimeout(timerDiamRef.current);
      timerDiamRef.current = null;
    }
  }, []);

  return {
    sedangMendengarkan,
    teksSementara,
    mulaiDengarkan,
    hentikanDengarkan,
    didukungBrowser,
  };
}