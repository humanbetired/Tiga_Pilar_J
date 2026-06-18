import { FaseSidang } from "./persona_penguji";

const URUTAN_FASE: FaseSidang[] = ["pembukaan", "presentasi", "tanya_jawab", "revisi", "penutup"];

export function faseSelanjutnya(fase: FaseSidang): FaseSidang {
  const idx = URUTAN_FASE.indexOf(fase);
  return URUTAN_FASE[Math.min(idx + 1, URUTAN_FASE.length - 1)];
}

export const BATAS_PERTANYAAN_TANYA_JAWAB = 8;