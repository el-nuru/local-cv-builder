// Motor de análisis ATS 100% local: extrae keywords de la oferta y las
// compara contra el CV. Sin LLM externo: tokenización + stopwords ES/EN.

const SCORE_WEIGHTS = { coverage: 0.5, completeness: 0.3, quantified: 0.2 }

const STOPWORDS = new Set(
  `a al algo algunas algunos ante antes como con contra cual cuando de del desde donde durante e el ella ellas ellos en entre era eran es esa esas ese eso esos esta estaba estaban estamos estan estar estas este estos fue fueron ha habia han hasta hay la las le les lo los mas me mi mis muy no nos nosotros o os otro para pero por porque que se sea ser si sin sobre son su sus te tiene tienen todo todos tu tus un una uno unos y ya
  the a an and or of to in for on with at by from as is are was were be been it its this that these those we you they he she i not no will would can could should our your their his her them us about into through during over between
  we re looking for who you will join our team work working role job description requirements required preferred experience years plus etc
  para buscamos buscando incorporar equipo requisitos requerido deseable experiencia años oferta perfil candidato responsabilidades funciones`.split(/\s+/),
)

function norm(word) {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

// Singular/plural básico: probamos la palabra tal cual y sin sufijos comunes.
function variants(word) {
  const out = new Set([word])
  if (word.endsWith('es') && word.length > 4) out.add(word.slice(0, -2))
  if (word.endsWith('s') && word.length > 3) out.add(word.slice(0, -1))
  if (word.endsWith('ing') && word.length > 5) {
    out.add(word.slice(0, -3))
    out.add(word.slice(0, -3) + 'e')
  }
  if (word.endsWith('ed') && word.length > 4) out.add(word.slice(0, -2))
  return [...out]
}

// Termina "técnica" si: aparece varias veces, viene en mayúsculas, contiene
// símbolos típicos de tech, o es un título de puesto conocido.
function isTechnical(raw, count) {
  if (count >= 2) return true
  if (/[.\/#+_-]/.test(raw)) return true
  if (/^[A-Z]{2,}[a-zA-Z0-9.\/#+_-]*$/.test(raw)) return true
  if (/\d/.test(raw)) return true
  return false
}

export function extractKeywords(jd, limit = 25) {
  const words = jd.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.\/#+_-]*/g) || []
  const freq = new Map()
  const rawForm = new Map()
  for (const raw of words) {
    const w = raw.replace(/[.,;:!?()]+$/, '')
    if (!w) continue
    const n = norm(w)
    if (n.length < 2 || STOPWORDS.has(n)) continue
    freq.set(n, (freq.get(n) || 0) + 1)
    if (!rawForm.has(n)) rawForm.set(n, w)
  }
  const scored = [...freq.entries()]
    .filter(([w, c]) => isTechnical(rawForm.get(w), c) || c >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
  return scored.map(([w]) => ({ term: w, display: rawForm.get(w) }))
}

// Texto completo del CV en minúsculas, para buscar coincidencias.
export function cvText(profile) {
  const parts = [
    profile.basics.name,
    profile.basics.label,
    profile.basics.summary,
    profile.basics.location,
    ...profile.work.flatMap((j) => [j.company, j.position, j.location, j.summary, ...j.highlights]),
    ...profile.projects.flatMap((p) => [p.name, p.role, p.description]),
    ...profile.education.flatMap((e) => [e.institution, e.area, e.studyType]),
    ...profile.skills.map((s) => s.name),
    ...profile.software.map((s) => s.name),
    ...profile.languages.flatMap((l) => [l.language, l.fluency]),
    ...profile.customSections.flatMap((s) => [s.title, s.content]),
  ]
  return norm(parts.filter(Boolean).join(' \n '))
}

// Completitud del perfil. Misma fuente de verdad para el score ATS y el
// checklist del paso final (las UI mapean id -> mensaje con final.i.<id>).
export function completenessChecks(p) {
  const b = p.basics
  return [
    { id: 'name', ok: !!b.name.trim() },
    { id: 'email', ok: !!b.email.trim() },
    { id: 'phone', ok: !!b.phone.trim() },
    { id: 'summary', ok: !!b.summary.trim() },
    { id: 'work', ok: p.work.length > 0 },
    { id: 'bullets', ok: p.work.some((j) => j.highlights.some((h) => h.trim())) },
    { id: 'skills', ok: !!(p.skills.length || p.software.length) },
    { id: 'edu', ok: p.education.length > 0 },
  ]
}

export function analyze(profile, jd) {
  const keywords = extractKeywords(jd)
  const haystack = cvText(profile)
  const matched = []
  const missing = []
  for (const k of keywords) {
    const found = variants(k.term).some((v) => haystack.includes(v))
    ;(found ? matched : missing).push(k.display)
  }

  const coverage = keywords.length ? matched.length / keywords.length : 0

  const checks = completenessChecks(profile)
  const completeness = checks.filter((c) => c.ok).length / checks.length

  const bullets = profile.work.flatMap((j) => j.highlights).filter((h) => h.trim())
  const quantified = bullets.length ? bullets.filter((h) => /\d/.test(h)).length / bullets.length : 0

  const score = Math.round(
    (coverage * SCORE_WEIGHTS.coverage + completeness * SCORE_WEIGHTS.completeness + quantified * SCORE_WEIGHTS.quantified) * 100,
  )

  return { score, coverage, completeness, quantified, matched, missing }
}
