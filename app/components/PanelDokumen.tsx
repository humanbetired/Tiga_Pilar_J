"use client";

import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface Props {
  fileUrl: string;
}

export default function PanelDokumen({ fileUrl }: Props) {
  const [jumlahHalaman, setJumlahHalaman] = useState(0);
  const [halamanAktif, setHalamanAktif] = useState(1);

  return (
    <div
      className="flex flex-col h-full"
      style={{ background: "var(--bg-panel)", borderRight: "1px solid var(--border-subtle)" }}
    >
      <div className="flex-1 overflow-auto flex items-center justify-center p-4">
        <Document
          file={fileUrl}
          onLoadSuccess={({ numPages }) => setJumlahHalaman(numPages)}
          loading={
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Memuat dokumen...
            </p>
          }
          error={
            <p className="text-sm" style={{ color: "var(--danger)" }}>
              Gagal memuat PDF.
            </p>
          }
        >
          <Page
            pageNumber={halamanAktif}
            width={480}
            renderAnnotationLayer={false}
          />
        </Document>
      </div>

      {jumlahHalaman > 0 && (
        <div
          className="flex items-center justify-center gap-4 px-4 py-3"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          <button
            onClick={() => setHalamanAktif((h) => Math.max(1, h - 1))}
            disabled={halamanAktif <= 1}
            className="px-3 py-1.5 rounded-full text-xs font-medium disabled:opacity-30"
            style={{ background: "var(--bg-panel-raised)", color: "var(--text-primary)", border: "1px solid var(--border-medium)" }}
          >
            Prev
          </button>
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Halaman {halamanAktif} dari {jumlahHalaman}
          </span>
          <button
            onClick={() => setHalamanAktif((h) => Math.min(jumlahHalaman, h + 1))}
            disabled={halamanAktif >= jumlahHalaman}
            className="px-3 py-1.5 rounded-full text-xs font-medium disabled:opacity-30"
            style={{ background: "var(--bg-panel-raised)", color: "var(--text-primary)", border: "1px solid var(--border-medium)" }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}