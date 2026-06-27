# Simulator Sidang Skripsi

A voice-driven AI application that simulates a thesis defense session. Students upload their thesis document, and an AI examiner conducts a structured oral examination based on the actual content of the document — asking questions, challenging arguments, and providing corrections when answers are insufficient.

Live demo: [tiga-pilar-j.vercel.app](https://tiga-pilar-j.vercel.app)

---

## Overview

Most thesis defense preparation tools are generic — they offer sample questions or static checklists that are not tied to the student's actual work. This application takes a different approach: the AI examiner reads the uploaded document and generates questions, follow-ups, and corrections that are specific to that thesis, not to a generic template.

The application is designed around a formal Indonesian thesis defense structure, with distinct phases (opening, presentation, Q&A, revision notes, closing), and a persona that mimics the interrogative style of an actual academic examiner rather than a helpful assistant.

---

## Core Features

**Document-grounded examination** — Students upload their thesis in PDF format. The full document text is extracted and injected into the examiner's context, so every question and correction references the actual content of that specific thesis.

**Voice-to-voice interaction** — Input is captured via browser-native Speech Recognition API (no audio upload required), and the examiner's responses are read aloud via Speech Synthesis API. The session runs as a real-time spoken conversation.

**Structured session phases** — The session follows a baku sequence: pembukaan (opening), presentasi (presentation), tanya jawab (Q&A), revisi (revision notes), and penutup (closing). Phase transitions are detected automatically based on conversational cues and question count.

**Debate dynamics** — Rather than following a linear evaluate-correct-proceed loop, the examiner is instructed to choose between three response modes: accepting a strong answer, challenging a sufficient answer to test depth, or correcting an insufficient answer with specific feedback and a follow-up request. This creates sessions that feel like actual deliberation rather than a rule-based checklist.

**Multi-provider LLM fallback** — Groq (primary) and Google Gemini (fallback) are configured in a cascading pattern. If the primary provider fails for any reason — rate limiting, API key issue, or downtime — the system automatically retries with the fallback provider without surfacing the failure to the user.

**PDF preview panel** — The session view is split into two panels: the left shows the uploaded PDF rendered page-by-page with navigation controls, and the right contains the conversation.

---

## Architecture

This is a Next.js application (App Router, TypeScript) with a serverless backend via API routes. All AI calls are server-side to protect API keys.

```
Client (browser)
  Web Speech API (STT, microphone input)
  Web Speech API (TTS, examiner voice output)
  react-pdf (PDF rendering)
  
Server (Next.js API routes)
  /api/upload-dokumen    Document upload and text extraction
  /api/sesi/mulai        Session initialization (first examiner message)
  /api/sesi/jawab        Turn-by-turn conversation with phase management

LLM layer (lib/)
  groq-client.ts         Primary LLM provider (Llama 3.3 70B via Groq)
  gemini-client.ts       Fallback LLM provider (Gemini Flash via Google AI)
  llm-fallback.ts        Cascading fallback logic
  persona-penguji.ts     Examiner persona, rubric, and debate dynamics
  ekstrak-dokumen.ts     PDF/DOCX/PPTX text extraction
```

**On the "AI" in this project**: the intelligence of the examiner persona comes entirely from prompt engineering, not from fine-tuning or RAG. The full document text is inserted directly into the prompt context (Llama 3.3 70B supports a 128K token context window, sufficient for most thesis documents without chunking). The system prompt in `lib/persona-penguji.ts` encodes the formal persona, an explicit evaluation rubric across four dimensions, and a branching decision framework for debate dynamics. This is an intentional architectural choice — a well-designed prompt with full document context outperforms a RAG-based approach for single-document, single-session use cases.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS, custom CSS variables |
| Primary LLM | Llama 3.3 70B via Groq API |
| Fallback LLM | Gemini Flash via Google AI Studio API |
| Speech Input | Web Speech API (SpeechRecognition) |
| Speech Output | Web Speech API (SpeechSynthesis) |
| PDF Rendering | react-pdf (pdfjs-dist) |
| Document Parsing | pdf-parse, mammoth, jszip + xml2js |
| Animation | framer-motion |
| Deployment | Vercel |

---

## Local Development

Clone the repository and install dependencies:

```bash
git clone https://github.com/YOUR_USERNAME/simulator-sidang-skripsi.git
cd simulator-sidang-skripsi
npm install
```

Create a `.env.local` file in the project root with the following keys:

```
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

Both keys are available for free. Groq API keys can be obtained at [console.groq.com](https://console.groq.com). Google AI Studio API keys can be obtained at [aistudio.google.com](https://aistudio.google.com).

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Usage

1. Open the application and enter the thesis title in the provided field
2. Upload the thesis document in PDF format (maximum 15MB)
3. Click "Mulai Simulasi Sidang" — the document is processed server-side and the session begins
4. The AI examiner opens the session with a formal greeting and requests a brief presentation
5. Respond verbally using the microphone button, or type in the text field
6. The microphone automatically stops recording after 2 seconds of silence
7. The examiner responds based on the content of the uploaded thesis
8. The session progresses through its phases automatically
9. At the end of the Q&A phase, the examiner reads a summary of revision points identified during the session

The session runs best in Google Chrome on desktop (Web Speech API support is most reliable in Chromium-based browsers).

---

## Design Decisions

**No RAG** — For single-session, single-document use cases where the document fits within the model's context window, direct context injection is simpler, faster, and more reliable than a retrieval pipeline. RAG adds complexity without meaningful benefit at this scale.

**Browser-native voice** — Using the Web Speech API for both input and output eliminates the cost and latency of a separate STT/TTS provider (Whisper, ElevenLabs) for a portfolio use case. The tradeoff is lower audio quality and browser dependency (Chrome recommended), which is acceptable.

**Stateless server** — Conversation history is maintained on the client and sent with each request. This avoids server-side session storage and makes the API routes fully stateless and serverless-compatible.

**Prompt over fine-tuning** — The examiner persona is implemented entirely through system prompt engineering rather than model fine-tuning. This makes it easy to iterate the persona without retraining, and is sufficient for the behavioral consistency required.

---

## Limitations

- Voice input quality depends on the user's microphone and ambient noise conditions
- Web Speech API language support for Indonesian (id-ID) varies across browsers and operating systems
- Free-tier LLM providers have rate limits; extended testing sessions may hit daily token quotas
- PDF files that are purely image-based (scanned without OCR) will not extract meaningful text
- The session is single-user and stateless; there is no authentication or session persistence across browser sessions

---

## License

MIT
