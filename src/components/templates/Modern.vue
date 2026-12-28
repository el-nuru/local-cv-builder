<script setup>
import { useSections } from '../../composables/sections'
import { useCvFormat } from '../../composables/cvFormat'
import { useI18n } from '../../i18n'

defineProps({
  profile: { type: Object, required: true },
})

const { visible } = useSections()
const { t } = useI18n()
const { langLabel, formatRange, stars, jobLine, eduLine } = useCvFormat()

// La plantilla moderna usa guion simple en los rangos de fechas.
const range = (start, end, current) => formatRange(start, end, current, ' - ')
</script>

<template>
  <div class="cv-modern">
    <header class="cv-header">
      <div class="cv-header-main">
        <h1>{{ profile.basics.name }}</h1>
        <p class="cv-label">{{ profile.basics.label }}</p>
        <p class="cv-contact">
          <span v-if="profile.basics.email">{{ profile.basics.email }}</span>
          <span v-if="profile.basics.phone">{{ profile.basics.phone }}</span>
          <span v-if="profile.basics.location">{{ profile.basics.location }}</span>
        </p>
        <p class="cv-links">
          <span v-if="profile.basics.linkedin">{{ profile.basics.linkedin }}</span>
          <span v-if="profile.basics.github">{{ profile.basics.github }}</span>
          <span v-if="profile.basics.website">{{ profile.basics.website }}</span>
        </p>
      </div>
      <img v-if="profile.basics.photo" :src="profile.basics.photo" class="cv-photo" alt="" />
    </header>

    <section v-if="profile.basics.summary">
      <h2>{{ t('cv.profile') }}</h2>
      <p>{{ profile.basics.summary }}</p>
    </section>

    <section v-if="visible('work', profile.work.length)">
      <h2>{{ t('cv.work') }}</h2>
      <div v-for="(job, i) in profile.work" :key="i" class="cv-item">
        <div class="cv-item-head">
          <div>
            <strong>{{ job.position }}</strong>
            <span v-if="jobLine(job)" class="cv-company"> · {{ jobLine(job) }}</span>
          </div>
          <span class="cv-dates">{{ range(job.startDate, job.endDate, job.current) }}</span>
        </div>
        <p v-if="job.summary" class="cv-summary">{{ job.summary }}</p>
        <ul v-if="job.highlights.some((h) => h.trim())">
          <li v-for="(h, j) in job.highlights" :key="j" v-show="h.trim()">{{ h }}</li>
        </ul>
      </div>
    </section>

    <section v-if="visible('projects', profile.projects.length)">
      <h2>{{ t('cv.projects') }}</h2>
      <div v-for="(proj, i) in profile.projects" :key="i" class="cv-item">
        <div class="cv-item-head">
          <div>
            <strong>{{ proj.name }}</strong>
            <span v-if="proj.role" class="cv-company"> · {{ proj.role }}</span>
          </div>
          <span class="cv-dates">{{ range(proj.startDate, proj.endDate, proj.current) }}</span>
        </div>
        <p v-if="proj.description" class="cv-paragraphs">{{ proj.description }}</p>
      </div>
    </section>

    <section v-if="visible('education', profile.education.length)">
      <h2>{{ t('cv.education') }}</h2>
      <div v-for="(edu, i) in profile.education" :key="i" class="cv-item">
        <div class="cv-item-head">
          <div>
            <strong>{{ eduLine(edu) }}</strong>
            <span class="cv-company"> · {{ edu.institution }}</span>
          </div>
          <span class="cv-dates">{{ range(edu.startDate, edu.endDate, false) }}</span>
        </div>
      </div>
    </section>

    <section v-if="visible('skills', profile.skills.length)">
      <h2>{{ t('cv.skills') }}</h2>
      <p class="cv-skills-line">
        <span v-for="(skill, i) in profile.skills" :key="i">{{ skill.name }}{{ i < profile.skills.length - 1 ? ' ·' : '' }}</span>
      </p>
    </section>

    <section v-if="visible('software', profile.software.length)">
      <h2>{{ t('cv.software') }}</h2>
      <ul class="cv-software">
        <li v-for="(item, i) in profile.software" :key="i">
          <span>{{ item.name }}</span>
          <span class="cv-stars" v-if="item.level">{{ stars(item.level) }}</span>
        </li>
      </ul>
    </section>

    <section v-if="visible('languages', profile.languages.length)">
      <h2>{{ t('cv.languages') }}</h2>
      <p class="cv-skills-line">
        <span v-for="(lang, i) in profile.languages" :key="i">
          {{ lang.language }} ({{ langLabel(lang.fluency) }}){{ i < profile.languages.length - 1 ? ' ·' : '' }}
        </span>
      </p>
    </section>

    <template v-for="(sec, i) in profile.customSections" :key="'custom' + i">
      <section v-if="visible('custom:' + i, sec.title.trim() || sec.content.trim())">
        <h2>{{ sec.title }}</h2>
        <p class="cv-paragraphs">{{ sec.content }}</p>
      </section>
    </template>
  </div>
</template>

<style scoped>
/*
 * Plantilla moderna pero ATS-safe: una sola columna, orden lineal,
 * sin tablas/columnas/gráficos. El look moderno viene de tipografía,
 * color de acento y espaciado, no de la estructura.
 */
.cv-modern {
  font-family: 'Segoe UI', Calibri, Arial, sans-serif;
  color: #1f2937;
  line-height: 1.5;
  font-size: 10.5pt;
}
.cv-header {
  border-left: 5px solid #2563eb;
  padding: 4px 0 4px 16px;
  margin-bottom: 18px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}
.cv-header-main {
  flex: 1;
}
.cv-photo {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 6px;
}
.cv-header h1 {
  margin: 0;
  font-size: 21pt;
  letter-spacing: 0.3px;
  color: #111827;
}
.cv-label {
  margin: 3px 0 6px;
  font-size: 12pt;
  font-weight: 600;
  color: #2563eb;
}
.cv-contact,
.cv-links {
  margin: 0;
  font-size: 9.5pt;
  color: #4b5563;
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}
section {
  margin-bottom: 15px;
}
h2 {
  font-size: 11pt;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #111827;
  margin: 0 0 8px;
  padding-bottom: 4px;
  border-bottom: 2px solid #2563eb;
  display: inline-block;
}
.cv-item {
  margin-bottom: 11px;
}
.cv-item-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
}
.cv-company {
  color: #4b5563;
}
.cv-summary {
  margin: 3px 0;
  color: #374151;
}
.cv-dates {
  white-space: nowrap;
  color: #6b7280;
  font-size: 9.5pt;
}
ul {
  margin: 5px 0 0;
  padding-left: 18px;
}
li {
  margin-bottom: 2px;
}
.cv-skills-line {
  margin: 0;
  line-height: 1.7;
}
.cv-software {
  list-style: none;
  padding-left: 0;
  max-width: 340px;
}
.cv-software li {
  display: flex;
  justify-content: space-between;
  margin-bottom: 3px;
}
.cv-stars {
  color: #2563eb;
  letter-spacing: 2px;
}
.cv-paragraphs {
  white-space: pre-line;
  margin: 3px 0 0;
}
</style>
