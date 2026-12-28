import { defineStore } from 'pinia'
import { sampleProfile } from '../data/sample'

const STORAGE_KEY = 'cv-builder:profile'
const TEMPLATE_KEY = 'cv-builder:template'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

// Rellena claves que falten en perfiles guardados con versiones anteriores del schema.
function normalize(p) {
  const base = clone(sampleProfile)
  const profile = { ...base, ...(p || {}) }
  profile.basics = { ...base.basics, ...((p && p.basics) || {}) }
  profile.coverLetter = { ...base.coverLetter, ...((p && p.coverLetter) || {}) }
  profile.meta = { ...base.meta, ...((p && p.meta) || {}) }
  for (const key of ['work', 'education', 'skills', 'software', 'languages', 'projects', 'customSections']) {
    if (!Array.isArray(profile[key])) profile[key] = []
  }
  // Niveles de idioma como claves canónicas; el texto se traduce en la UI.
  const langMap = {
    A1: 'basic', A2: 'basic', 'básico': 'basic', basic: 'basic',
    B1: 'medium', medio: 'medium', intermediate: 'medium',
    B2: 'conversational', C1: 'conversational', C2: 'conversational',
    conversacional: 'conversational', conversational: 'conversational',
    nativo: 'native', native: 'native',
  }
  for (const lang of profile.languages) {
    if (langMap[lang.fluency]) lang.fluency = langMap[lang.fluency]
  }
  return profile
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalize(JSON.parse(raw))
  } catch (e) {
    console.warn('No se pudo cargar el perfil guardado', e)
  }
  return clone(sampleProfile)
}

export const useCvStore = defineStore('cv', {
  state: () => ({
    profile: loadProfile(),
    template: localStorage.getItem(TEMPLATE_KEY) || 'classic',
  }),
  actions: {
    save() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile))
    },
    setTemplate(id) {
      this.template = id
      localStorage.setItem(TEMPLATE_KEY, id)
    },
    isHidden(sectionId) {
      return this.profile.meta.hiddenSections.includes(sectionId)
    },
    toggleSection(sectionId) {
      const hidden = this.profile.meta.hiddenSections
      const i = hidden.indexOf(sectionId)
      if (i >= 0) hidden.splice(i, 1)
      else hidden.push(sectionId)
      this.save()
    },
    reset() {
      this.profile = clone(sampleProfile)
      this.save()
    },
    // Fusiona un perfil importado (p. ej. desde LinkedIn). Sobrescribe los
    // datos básicos que vengan y REEMPLAZA las secciones con contenido nuevo.
    applyImport(data) {
      const p = this.profile
      for (const [key, value] of Object.entries(data.basics || {})) {
        if (value) p.basics[key] = value
      }
      // Reemplazo total: el import es la fuente de verdad. Las secciones que el
      // PDF no trae quedan vacías (nada de datos de ejemplo sobrevive).
      for (const key of ['work', 'education', 'skills', 'software', 'languages', 'projects', 'customSections']) {
        p[key] = Array.isArray(data[key]) ? data[key] : []
      }
      this.save()
    },
  },
})
