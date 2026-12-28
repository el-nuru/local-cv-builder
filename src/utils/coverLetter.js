// Genera un borrador de carta de presentación a partir del perfil.
// Es solo un punto de partida: el usuario lo edita a mano después.

function yearsOfExperience(profile) {
  const now = new Date().toISOString().slice(0, 7)
  const dates = profile.work
    .flatMap((j) => [j.startDate, j.current || !j.endDate ? now : j.endDate])
    .filter(Boolean)
    .sort()
  if (dates.length < 2) return ''
  const first = new Date(dates[0] + '-01')
  const last = new Date(dates[dates.length - 1] + '-01')
  const years = Math.max(1, Math.round((last - first) / (365.25 * 24 * 3600 * 1000)))
  return `${years}`
}

export function generateDraft(profile, company, position, t = (k) => k) {
  const b = profile.basics
  const years = yearsOfExperience(profile)
  const current = profile.work.find((j) => j.current) || profile.work[0]
  const skills = [...profile.software, ...profile.skills]
    .map((s) => s.name)
    .filter(Boolean)
    .slice(0, 4)
  const bestBullet = current?.highlights?.find((h) => /\d/.test(h)) || current?.highlights?.[0] || ''

  const dest = company || t('draft.theirCompany')
  const role = position ? t('draft.forRole', { position }) : ''

  return [
    company ? t('draft.greetingTeam', { company }) : t('draft.greetingGeneric'),
    '',
    t('draft.intro', { name: b.name, label: b.label, years, role, company: dest }),
    '',
    bestBullet
      ? t('draft.proof', { company: current?.company || '', position: current?.position || '', bullet: bestBullet.charAt(0).toLowerCase() + bestBullet.slice(1) })
      : t('draft.fallback', { company: current?.company || '', position: current?.position || '' }),
    skills.length ? t('draft.skills', { skills: skills.join(', ') }) : '',
    '',
    t('draft.close'),
    '',
    t('draft.signoff'),
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
