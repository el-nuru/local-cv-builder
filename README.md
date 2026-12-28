# CV Builder

Creador de CV local-first (sin web service): edita, adapta y exporta tu CV desde el navegador. Tus datos nunca salen de tu máquina (localStorage); la IA es opcional y se configura con tu propia API key.

## Stack

Vue 3 + Vite + Pinia. Exportación PDF (pdfmake) y DOCX (docx). Importación de PDF de LinkedIn con pdf.js, 100% local.

## Uso

```bash
npm install
npm run dev
```

Abre la URL del dev server y sigue el wizard: Perfil → Experiencia → Educación → Habilidades → Software → Idiomas → Proyectos → Carta de presentación → IA (opcional) → Revisar y descargar.

## Features

- Wizard por pasos con CRUD completo y reordenamiento
- 2 plantillas ATS-safe: Classic y Modern (una columna, parsers-friendly)
- i18n ES / EN / JA
- Export a PDF y DOCX aplicando la plantilla activa
- Importación de perfil de LinkedIn desde su PDF
- ATS check local: pega la oferta y puntúa tu CV contra ella
- Carta de presentación con borrador automático
- Adaptación con IA (Kimi, GPT, Claude u Ollama) con tu propia key
