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
</script>

<template>
  <div class="cv-classic">
    <header class="cv-header">
      <img v-if="profile.basics.photo" :src="profile.basics.photo" class="cv-photo" alt="" />
      <div class="cv-header-text">
        <h1>{{ profile.basics.name }}</h1>
        <p class="cv-label">{{ profile.basics.label }}</p>
        <p class="cv-contact">
          <span v-if="profile.basics.email">{{ profile.basics.email }}</span>
          <span v-if="profile.basics.phone">{{ profile.basics.phone }}</span>
          <span v-if="profile.basics.location">{{ profile.basics.location }}</span>
        </p>
        <p class="cv-links">
          <span v-if="profile.basics.linkedin">LinkedIn: {{ profile.basics.linkedin }}</span>
          <span v-if="profile.basics.github">GitHub: {{ profile.basics.github }}</span>
          <span v-if="profile.basics.website">{{ profile.basics.website }}</span>
        </p>
      </div>
    </header>

    <section v-if="profile.basics.summary">
      <h2>{{ t('cv.summary') }}</h2>
      <p>{{ profile.basics.summary }}</p>
    </section>

    <section v-if="visible('work', profile.work.length)">
      <h2>{{ t('cv.work') }}</h2>
      <div v-for="(job, i) in profile.work" :key="i" class="cv-item">
        <div class="cv-item-head">
          <div>
            <strong>{{ job.position }}</strong>
            <template v-if="jobLine(job)"> — {{ jobLine(job) }}</template>
          </div>
          <span class="cv-dates">{{ formatRange(job.startDate, job.endDate, job.current) }}</span>
        </div>
        <p v-if="job.summary">{{ job.summary }}</p>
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
            <template v-if="proj.role"> — {{ proj.role }}</template>
          </div>
          <span class="cv-dates">{{ formatRange(proj.startDate, proj.endDate, proj.current) }}</span>
        </div>
        <p v-if="proj.description" class="cv-paragraphs">{{ proj.description }}</p>
      </div>
    </section>

    <section v-if="visible('education', profile.education.length)">
      <h2>{{ t('cv.education') }}</h2>
      <div v-for="(edu, i) in profile.education" :key="i" class="cv-item">
        <div class="cv-item-head">
          <div>
            <strong>{{ eduLine(edu) }}</strong> — {{ edu.institution }}
          </div>
          <span class="cv-dates">{{ formatRange(edu.startDate, edu.endDate, false) }}</span>
        </div>
      </div>
    </section>

    <section v-if="visible('skills', profile.skills.length)">
      <h2>{{ t('cv.skills') }}</h2>
      <ul class="cv-inline">
        <li v-for="(skill, i) in profile.skills" :key="i">{{ skill.name }}</li>
      </ul>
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
      <ul class="cv-inline">
        <li v-for="(lang, i) in profile.languages" :key="i">{{ lang.language }} ({{ langLabel(lang.fluency) }})</li>
      </ul>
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
.cv-classic {
  font-family: Georgia, 'Times New Roman', serif;
  color: #1a1a1a;
  line-height: 1.45;
  font-size: 11pt;
}
.cv-header {
  border-bottom: 2px solid #1a1a1a;
  padding-bottom: 8px;
  margin-bottom: 14px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.cv-photo {
  width: 90px;
  height: 90px;
  object-fit: cover;
  border: 1px solid #999;
}
.cv-header-text {
  flex: 1;
}
.cv-header h1 {
  margin: 0;
  font-size: 20pt;
}
.cv-label {
  margin: 2px 0 4px;
  font-weight: bold;
  color: #333;
}
.cv-contact,
.cv-links {
  margin: 0;
  font-size: 9.5pt;
  color: #444;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
section {
  margin-bottom: 14px;
}
h2 {
  font-size: 12pt;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-bottom: 1px solid #999;
  padding-bottom: 2px;
  margin: 0 0 8px;
}
.cv-item {
  margin-bottom: 10px;
}
.cv-item-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.cv-dates {
  white-space: nowrap;
  color: #555;
  font-size: 10pt;
}
ul {
  margin: 4px 0 0;
  padding-left: 18px;
}
.cv-inline {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  list-style: none;
  padding-left: 0;
}
.cv-software {
  list-style: none;
  padding-left: 0;
}
.cv-software li {
  display: flex;
  justify-content: space-between;
  max-width: 320px;
  margin-bottom: 3px;
}
.cv-stars {
  color: #333;
  letter-spacing: 2px;
}
.cv-paragraphs {
  white-space: pre-line;
  margin: 3px 0 0;
}
</style>
