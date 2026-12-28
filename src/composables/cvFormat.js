import { useI18n } from '../i18n'

// Formateo compartido de las plantillas del CV.
export function useCvFormat() {
  const { t } = useI18n()

  const LANG_KEYS = ['basic', 'medium', 'conversational', 'native']
  const langLabel = (fluency) => (LANG_KEYS.includes(fluency) ? t('lang.' + fluency) : fluency)

  const formatDate = (value) => {
    if (!value) return ''
    const [year, month] = value.split('-')
    return `${month}/${year}`
  }

  // sep permite a cada plantilla usar su guion ('–' clásica, '-' moderna).
  const formatRange = (start, end, current, sep = ' – ') => {
    const s = formatDate(start)
    const e = current || !end ? t('cv.present') : formatDate(end)
    return s ? `${s}${sep}${e}` : ''
  }

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)

  const jobLine = (job) => [job.company, job.location].filter(Boolean).join(' · ')

  const eduLine = (edu) => [edu.studyType, edu.area].filter(Boolean).join(` ${t('cv.in')} `)

  return { langLabel, formatDate, formatRange, stars, jobLine, eduLine }
}
