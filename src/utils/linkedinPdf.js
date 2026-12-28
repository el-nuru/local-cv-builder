// Importa el PDF "Guardar como PDF" del perfil de LinkedIn.
// El PDF es de DOS columnas: barra lateral (contacto, aptitudes, idiomas,
// certificaciones, publicaciones) a la IZQUIERDA (x < 33% del ancho) y
// contenido principal a la derecha. Se separan por coordenada X antes de parsear.

async function getPdfjs() {
  const pdfjsLib = await import('pdfjs-dist')
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl
  return pdfjsLib
}

const MONTHS = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
  ene: '01', abr: '04', ago: '08', dic: '12',
}

// "abril de 2025" | "Apr 2025" | "January 2020" -> "2025-04"
export function parseLinkedInDate(value) {
  if (!value) return ''
  if (/^\d{4}-\d{2}$/.test(value)) return value
  const m = value.match(/([A-Za-zñÑáéíóúÁÉÍÓÚ]+)(?:\s+de)?\s+(\d{4})/)
  if (!m) return ''
  const mon = MONTHS[m[1].slice(0, 3).toLowerCase()]
  return mon ? `${m[2]}-${mon}` : ''
}

const HEADINGS = {
  summary: ['extracto', 'resumen', 'summary'],
  experience: ['experiencia', 'experience'],
  education: ['educación', 'educacion', 'education'],
  skills: ['aptitudes principales', 'competencias', 'habilidades', 'skills', 'top skills'],
  languages: ['languages', 'idiomas'],
  certifications: ['certifications', 'certificaciones', 'licenses', 'licencias'],
  publications: ['publications', 'publicaciones'],
  projects: ['projects', 'proyectos'],
  honors: ['honors-awards', 'honores y premios', 'premios'],
}

function headingOf(line) {
  const l = line.toLowerCase().replace(/\s+/g, ' ').trim()
  for (const [key, variants] of Object.entries(HEADINGS)) {
    if (variants.includes(l)) return key
  }
  return null
}

// Líneas basura del chrome del PDF de LinkedIn
const JUNK = /^(contactar|message|mensaje|save to pdf|guardar como pdf|page \d+ of \d+|página \d+ de \d+)$/i

// Captura email / teléfono / URL de LinkedIn de una línea de contacto.
// Devuelve true si la línea era de contacto.
function parseContactLine(line, contact) {
  if (/@/.test(line) && !contact.email) {
    contact.email = line.trim()
    return true
  }
  if (/\+\d[\d\s-]{6,}/.test(line) && !contact.phone) {
    contact.phone = line.trim()
    return true
  }
  if (/linkedin\.com/i.test(line)) {
    contact.linkedin = line.replace(/\s*\(LinkedIn\)\s*$/i, '').trim()
    return true
  }
  return false
}

// Devuelve { main: [...], side: [...] } separando por columnas.
async function extractColumns(file) {
  const pdfjsLib = await getPdfjs()
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise
  const main = []
  const side = []
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p)
    const width = page.view[2]
    const content = await page.getTextContent()
    const rows = new Map()
    for (const item of content.items) {
      const x = item.transform[4]
      const y = Math.round(item.transform[5])
      const col = x >= width * 0.33 ? 'main' : 'side'
      const key = `${col}:${y}`
      if (!rows.has(key)) rows.set(key, [])
      rows.get(key).push([x, item.str])
    }
    for (const [key, parts] of [...rows.entries()].sort((a, b) => {
      const ya = Number(a[0].split(':')[1])
      const yb = Number(b[0].split(':')[1])
      return yb - ya
    })) {
      const line = parts
        .sort((a, b) => a[0] - b[0])
        .map(([, s]) => s)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (!line || JUNK.test(line)) continue
      ;(key.startsWith('main') ? main : side).push(line)
    }
  }
  return { main, side }
}

// "abril de 2025 - diciembre de 2026 (1 año 9 meses)" -> {start, end, current}
function parseRange(line) {
  const m = line.match(
    /([A-Za-zñáéíóú]+)(?:\s+de)?\s+(\d{4})\s*[-–—]\s*([A-Za-zñáéíóú]+(?:\s+de)?\s+\d{4}|actualidad|present|presente)/i,
  )
  if (!m) return null
  const current = /actualidad|present/i.test(m[3])
  return {
    start: parseLinkedInDate(`${m[1]} ${m[2]}`),
    end: current ? '' : parseLinkedInDate(m[3]),
    current,
  }
}

// Estructura del bloque principal:
//   Nombre / teléfono / email / titular / ubicación / URL LinkedIn
//   Extracto: párrafos…
//   Experiencia: Empresa / Cargo / fechas / ubicación / descripción…
function parseMain(lines) {
  const basics = {}
  const work = []
  const projects = []
  const rest = []

  let i = 0
  // Cabecera: nombre + líneas de contacto; termina al llegar al primer heading
  if (lines.length) basics.name = lines[0]
  for (i = 1; i < Math.min(lines.length, 10); i++) {
    const line = lines[i]
    if (headingOf(line)) break
    if (!parseContactLine(line, basics)) {
      // No era contacto: titular y ubicación en orden de aparición.
      if (!basics.label) basics.label = line
      else if (!basics.location) basics.location = line
    }
  }

  let section = 'header'
  let currentJob = null
  let currentProject = null
  let expect = null // dentro de experiencia: qué línea sigue

  for (; i < lines.length; i++) {
    const line = lines[i]
    const h = headingOf(line)
    if (h) {
      section = h
      expect = null
      continue
    }
    if (section === 'summary') {
      basics.summary = (basics.summary ? basics.summary + ' ' : '') + line
      continue
    }
    if (section === 'projects') {
      // Entrada nueva = línea con marcador "» ": "» Nombre - Rol"
      if (line.startsWith('» ')) {
        currentProject = { name: '', role: '', startDate: '', endDate: '', current: false, description: '' }
        const sep = line.slice(2).split(' - ')
        currentProject.name = sep[0].trim()
        currentProject.role = sep.slice(1).join(' - ').trim()
        projects.push(currentProject)
      } else if (currentProject) {
        currentProject.description = (currentProject.description ? currentProject.description + ' ' : '') + line
      }
      continue
    }
    if (section === 'experience') {
      const range = parseRange(line)
      if (range) {
        // La entrada se abrió antes: company / position ya capturados por expect
        if (currentJob) {
          currentJob.startDate = range.start
          currentJob.endDate = range.end
          currentJob.current = range.current
        } else {
          currentJob = { company: '', position: '', location: '', startDate: range.start, endDate: range.end, current: range.current, summary: '', highlights: [] }
          work.push(currentJob)
        }
        expect = 'location'
        continue
      }
      if (!currentJob) {
        currentJob = { company: line, position: '', location: '', startDate: '', endDate: '', current: false, summary: '', highlights: [] }
        work.push(currentJob)
        expect = 'position'
        continue
      }
      // En descripción: es nueva empresa solo si a dos líneas más abajo hay fechas
      if (
        expect === 'description' &&
        !/[.!?]$/.test(line) &&
        line.length <= 50 &&
        parseRange(lines[i + 2] || '')
      ) {
        currentJob = { company: line, position: '', location: '', startDate: '', endDate: '', current: false, summary: '', highlights: [] }
        work.push(currentJob)
        expect = 'position'
        continue
      }
      if (expect === 'position') {
        currentJob.position = line
        expect = 'dates'
        continue
      }
      if (expect === 'location') {
        // Puede ser ubicación o el inicio de la descripción; si parece ciudad, es ubicación
        if (/^[A-Za-zÁÉÍÓÚñáéíóú .,/()-]{3,60}$/.test(line) && line.length < 60 && !/[.]$/.test(line)) {
          currentJob.location = line
        } else {
          currentJob.summary = (currentJob.summary ? currentJob.summary + ' ' : '') + line
        }
        expect = 'description'
        continue
      }
      // description (incluye saltos de página)
      currentJob.summary = (currentJob.summary ? currentJob.summary + ' ' : '') + line
      continue
    }
    // Otras secciones del bloque principal (educación, etc.)
    rest.push(line)
  }
  return { basics, work, projects, rest }
}

function parseSide(side) {
  const skills = []
  const languages = []
  const custom = []
  const contact = {}
  let section = null
  let currentCustom = null

  for (const line of side) {
    const h = headingOf(line)
    if (h) {
      if (currentCustom) custom.push(currentCustom)
      section = h
      currentCustom = h === 'certifications' || h === 'publications' || h === 'honors'
        ? { title: h === 'publications' ? 'Publicaciones' : h === 'honors' ? 'Honores y premios' : 'Certificaciones', content: '' }
        : null
      continue
    }
    // Bloque de contacto: antes del primer heading de la sidebar
    if (!section) {
      parseContactLine(line, contact)
      continue
    }
    if (section === 'skills') {
      // LinkedIn no trae nivel: van a Habilidades (lista), no a Software (estrellas)
      skills.push({ name: line, level: '' })
    } else if (section === 'languages') {
      const m = line.match(/^(.*?)\s*\((.+)\)$/)
      const map = {
        'native or bilingual': 'native', nativo: 'native',
        'full professional': 'conversational', 'profesional completa': 'conversational',
        'professional working': 'conversational', 'profesional': 'conversational',
        'limited working': 'medium', 'limitada': 'medium',
        elementary: 'basic', elemental: 'basic',
      }
      if (m) {
        languages.push({ language: m[1].trim(), fluency: map[m[2].toLowerCase()] || 'conversational' })
      } else {
        languages.push({ language: line, fluency: 'conversational' })
      }
    } else if (currentCustom) {
      currentCustom.content = (currentCustom.content ? currentCustom.content + '\n' : '') + line
    }
  }
  if (currentCustom) custom.push(currentCustom)
  return { skills, languages, custom, contact }
}

// Educación desde el bloque principal: "Escuela" / "Grado, campo · (fecha - fecha)"
function parseEducation(lines) {
  const out = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(.*?)\s*(?:·\s*)?\((.+?)\s*[-–—]\s*(.+?)\)$/i)
    if (m) {
      const parts = m[1].split(',').map((s) => s.trim()).filter(Boolean)
      out.push({
        institution: (lines[i - 1] || '').trim(),
        studyType: parts[0] || '',
        area: parts.slice(1).join(', ') || '',
        startDate: parseLinkedInDate(m[2]),
        endDate: parseLinkedInDate(m[3]),
      })
      continue
    }
    const range = parseRange(lines[i])
    if (range && i >= 2) {
      const parts = (lines[i - 1] || '').split(',').map((s) => s.trim())
      out.push({
        institution: (lines[i - 2] || '').trim(),
        studyType: parts[0] || '',
        area: parts.slice(1).join(', ') || '',
        startDate: range.start,
        endDate: range.end,
      })
    }
  }
  return out
}

/**
 * Importa el PDF del perfil de LinkedIn.
 * Devuelve un objeto parcial de perfil (mismo contrato que applyImport).
 */
export async function importLinkedInPdf(file) {
  const { main, side } = await extractColumns(file)
  const { basics, work, projects, rest } = parseMain(main)
  const { skills, languages, custom, contact } = parseSide(side)
  Object.assign(basics, contact)

  const result = { basics, work, education: parseEducation(rest), skills, software: [], languages, projects, customSections: custom }
  return result
}
