# CV Builder

Local-first CV builder (no web service): edit, tailor and export your CV from the browser. Your data never leaves your machine (localStorage); AI features are optional and use your own API key.

## Stack

Vue 3 + Vite + Pinia. PDF export (pdfmake) and DOCX export (docx). LinkedIn PDF import with pdf.js, fully local.

## Usage

```bash
npm install
npm run dev
```

Open the dev server URL and follow the wizard: Profile → Work → Education → Skills → Software → Languages → Projects → Cover letter → AI (optional) → Review & download.

## Features

- Step-by-step wizard with full CRUD and reordering
- 2 ATS-safe templates: Classic and Modern (single-column, parser-friendly)
- i18n ES / EN / JA
- PDF and DOCX export using the active template
- LinkedIn profile import from its PDF
- Local ATS check: paste a job description and score your CV against it
- Cover letter with automatic draft generator
- AI tailoring (Kimi, GPT, Claude or Ollama) with your own key
