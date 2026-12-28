// Exportación del CV a Word (.docx) y PDF desde los datos del perfil.
// Ambos formatos se construyen desde el mismo modelo plano (buildCvModel):
// secciones con entradas de cabecera + fechas + párrafos + bullets.

import { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak, TabStopType } from 'docx'
import pdfMake from 'pdfmake/build/pdfmake'
import pdfFonts from 'pdfmake/build/vfs_fonts'

// pdfmake (CJS): según el bundler el vfs llega como {pdfMake:{vfs}} o {vfs}.
pdfMake.vfs = pdfFonts.pdfMake?.vfs ?? pdfFonts.vfs
// Familias estándar PDF (no necesitan vfs): Times para la plantilla clásica.
// El container trae las métricas; addFontContainer las registra (0.3.x no expone
// registerStdFonts en la instancia).
import timesFonts from 'pdfmake/build/standard-fonts/Times.js'
pdfMake.addFontContainer(timesFonts)
pdfMake.fonts = {
  ...pdfMake.fonts,
  Times: { normal: 'Times-Roman', bold: 'Times-Bold', italics: 'Times-Italic', bolditalics: 'Times-BoldItalic' },
}

const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)

const fileBase = (profile) => (profile.basics.name || 'cv').trim().replace(/\s+/g, '_')

// Temas por plantilla para los exports. Classic = serif y sobrio; Modern = sans y azul.
const DOCX_THEMES = {
  classic: { font: 'Georgia', heading: '111111', uppercaseHeadings: true, title: '111111' },
  modern: { font: 'Calibri', heading: '2563eb', uppercaseHeadings: false, title: '111827' },
}
const PDF_THEMES = {
  classic: { font: 'Times', heading: '#111111', uppercaseHeadings: true, title: '#111111', hSize: 12 },
  modern: { font: 'Roboto', heading: '#2563eb', uppercaseHeadings: false, title: '#111827', hSize: 12 },
}

// Modelo plano del CV. helpers = { t, formatRange, langLabel } (useCvFormat + i18n).
export function buildCvModel(profile, { t, formatRange, langLabel }) {
  const p = profile
  const sections = []
  const push = (heading, entries) => sections.push({ heading, entries })

  if (p.work.length) {
    push(t('cv.work'), p.work.map((j) => ({
      head: [j.position, [j.company, j.location].filter(Boolean).join(' · ')].filter(Boolean).join(' — '),
      dates: formatRange(j.startDate, j.endDate, j.current),
      paragraphs: [j.summary].filter((s) => s && s.trim()),
      bullets: j.highlights.filter((h) => h.trim()),
    })))
  }

  if (p.projects.length) {
    push(t('cv.projects'), p.projects.map((proj) => ({
      head: [proj.name, proj.role].filter(Boolean).join(' — '),
      dates: formatRange(proj.startDate, proj.endDate, proj.current),
      paragraphs: [proj.description].filter((s) => s && s.trim()),
      bullets: [],
    })))
  }

  if (p.education.length) {
    push(t('cv.education'), p.education.map((e) => ({
      head: [[e.studyType, e.area].filter(Boolean).join(` ${t('cv.in')} `), e.institution].filter(Boolean).join(' — '),
      dates: formatRange(e.startDate, e.endDate, false),
      paragraphs: [],
      bullets: [],
    })))
  }

  if (p.skills.length) {
    push(t('cv.skills'), [{ head: '', dates: '', paragraphs: [p.skills.map((s) => s.name).join(' · ')], bullets: [] }])
  }

  if (p.software.length) {
    push(t('cv.software'), [{
      head: '', dates: '',
      paragraphs: p.software.map((s) => s.name),
      // Nivel por entrada: el DOCX lo pinta con estrellas y el PDF con "n/5"
      // (la fuente Roboto de pdfmake no incluye los glifos ★/☆).
      levels: p.software.map((s) => s.level || 0),
      bullets: [],
    }])
  }

  if (p.languages.length) {
    push(t('cv.languages'), [{
      head: '', dates: '',
      paragraphs: [p.languages.map((l) => `${l.language} (${langLabel(l.fluency)})`).join(' · ')],
      bullets: [],
    }])
  }

  for (const sec of p.customSections) {
    if (!sec.title.trim() && !sec.content.trim()) continue
    push(sec.title, [{ head: '', dates: '', paragraphs: sec.content.split('\n').filter((l) => l.trim()), bullets: [] }])
  }

  const letter = p.coverLetter.body.trim() && p.meta.printLetter ? p.coverLetter.body : null
  return { basics: p.basics, sections, letter, signKey: 'letter.sign' }
}

// ---------- DOCX ----------

const dxHeading = (text, theme) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 80 },
    children: [new TextRun({ text: theme.uppercaseHeadings ? text.toUpperCase() : text, bold: true, color: theme.heading, font: theme.font })],
  })

const dxPara = (text, theme, opts = {}) =>
  new Paragraph({ spacing: { after: 60 }, ...opts, children: [new TextRun({ text, font: theme.font })] })

// Encabezado de entrada: línea principal + fechas en tab stop derecho.
const dxEntryHead = (main, dates, theme) =>
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: 9800 }],
    spacing: { before: 120, after: 40 },
    children: [
      new TextRun({ text: main, bold: true, font: theme.font }),
      ...(dates ? [new TextRun({ text: '\t' + dates, color: '555555', font: theme.font })] : []),
    ],
  })

export function buildCvDocx(model, t, template = 'classic') {
  const theme = DOCX_THEMES[template] || DOCX_THEMES.classic
  const b = model.basics
  const out = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: b.name, bold: true, size: 40, color: theme.title, font: theme.font })] }),
    dxPara([b.label, [b.email, b.phone, b.location].filter(Boolean).join(' · ')].filter(Boolean).join(' — '), theme),
  ]
  const links = [b.linkedin, b.github, b.website].filter(Boolean)
  if (links.length) out.push(dxPara(links.join('   '), theme))

  for (const sec of model.sections) {
    out.push(dxHeading(sec.heading, theme))
    for (const e of sec.entries) {
      if (e.head || e.dates) out.push(dxEntryHead(e.head, e.dates, theme))
      e.paragraphs.forEach((text, i) => {
        const level = e.levels?.[i]
        out.push(dxPara(level ? `${text}   ${stars(level)}` : text, theme))
      })
      for (const text of e.bullets) out.push(dxPara(text, theme, { bullet: { level: 0 } }))
    }
  }

  if (model.letter) {
    out.push(new Paragraph({ children: [new PageBreak()] }))
    out.push(dxPara([b.name, b.label].filter(Boolean).join(' — '), theme))
    out.push(dxPara([b.email, b.phone, b.location].filter(Boolean).join(' · '), theme))
    for (const line of model.letter.split('\n')) out.push(dxPara(line, theme))
    out.push(dxPara(t(model.signKey), theme), dxPara(b.name, theme))
  }

  return new Document({ sections: [{ children: out }] })
}

export async function downloadDocx(profile, helpers) {
  const model = buildCvModel(profile, helpers)
  const blob = await Packer.toBlob(buildCvDocx(model, helpers.t, helpers.template))
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${fileBase(profile)}.docx`
  a.click()
  URL.revokeObjectURL(url)
}

// ---------- PDF (pdfmake, descarga directa) ----------

function pdfDef(model, t, template = 'classic') {
  const theme = PDF_THEMES[template] || PDF_THEMES.classic
  const b = model.basics
  const content = [
    { text: b.name, style: 'title', color: theme.title },
    { text: [b.label, [b.email, b.phone, b.location].filter(Boolean).join(' · ')].filter(Boolean).join(' — '), style: 'meta' },
  ]
  const links = [b.linkedin, b.github, b.website].filter(Boolean)
  if (links.length) content.push({ text: links.join('   '), style: 'meta' })

  for (const sec of model.sections) {
    content.push({ text: theme.uppercaseHeadings ? sec.heading.toUpperCase() : sec.heading, style: 'h', color: theme.heading })
    for (const e of sec.entries) {
      if (e.head || e.dates) {
        content.push({
          columns: [
            { text: e.head, bold: true },
            ...(e.dates ? [{ text: e.dates, style: 'dates', width: 'auto' }] : []),
          ],
          columnGap: 12,
          margin: [0, 5, 0, 2],
        })
      }
      e.paragraphs.forEach((text, i) => {
        const level = e.levels?.[i]
        content.push({ text: level ? `${text} — ${level}/5` : text, style: 'body' })
      })
      if (e.bullets.length) content.push({ ul: e.bullets, style: 'body', margin: [0, 0, 0, 4] })
    }
  }

  if (model.letter) {
    content.push({ text: '', pageBreak: 'before' })
    content.push({ text: [b.name, b.label].filter(Boolean).join(' — '), style: 'meta' })
    content.push({ text: [b.email, b.phone, b.location].filter(Boolean).join(' · '), style: 'meta', margin: [0, 0, 0, 12] })
    for (const line of model.letter.split('\n')) content.push({ text: line, style: 'body' })
    content.push({ text: t(model.signKey), margin: [0, 14, 0, 0] })
    content.push({ text: b.name, bold: true })
  }

  return {
    pageSize: 'A4',
    pageMargins: [44, 52, 44, 52],
    defaultStyle: { font: theme.font },
    content,
    styles: {
      title: { fontSize: 20, bold: true, margin: [0, 0, 0, 4] },
      meta: { fontSize: 9, color: '#444444', margin: [0, 0, 0, 2] },
      h: { fontSize: theme.hSize, bold: true, margin: [0, 12, 0, 4] },
      body: { fontSize: 10, margin: [0, 0, 0, 3] },
      dates: { fontSize: 9, color: '#555555' },
    },
  }
}

export function downloadPdf(profile, helpers) {
  const model = buildCvModel(profile, helpers)
  pdfMake.createPdf(pdfDef(model, helpers.t, helpers.template)).download(`${fileBase(profile)}.pdf`)
}
