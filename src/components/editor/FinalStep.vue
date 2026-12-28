<script setup>
import { ref, computed } from 'vue'
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useCvFormat } from '../../composables/cvFormat'
import { analyze, completenessChecks } from '../../utils/ats'
import { downloadDocx, downloadPdf } from '../../utils/exporters'

const store = useCvStore()
const { t } = useI18n()
const { formatRange, langLabel } = useCvFormat()
const p = store.profile

const jd = ref('')
const result = ref(null)
const exporting = ref(false)

// Helpers de export: la plantilla activa define fuente/colores y el separador de fechas.
const exportHelpers = computed(() => ({
  t,
  langLabel,
  template: store.template,
  formatRange: (s, e, c) => formatRange(s, e, c, store.template === 'modern' ? ' - ' : ' – '),
}))

const issues = computed(() => {
  const out = []
  for (const c of completenessChecks(p)) {
    if (!c.ok) out.push(t('final.i.' + c.id))
    if (c.id === 'bullets') {
      const all = p.work.flatMap((j) => j.highlights)
      if (all.length && !all.some((h) => /\d/.test(h))) out.push(t('final.i.quant'))
    }
  }
  return out
})

const ready = computed(() => issues.value.length === 0)

function runAnalysis() {
  if (!jd.value.trim()) return
  result.value = analyze(p, jd.value)
}

async function exportDocx() {
  exporting.value = true
  try {
    await downloadDocx(p, exportHelpers.value)
  } finally {
    exporting.value = false
  }
}

function exportPdf() {
  exporting.value = true
  try {
    downloadPdf(p, exportHelpers.value)
  } finally {
    exporting.value = false
  }
}

const SCORE_GOOD = 70
const SCORE_MID = 45

const scoreClass = computed(() => {
  if (!result.value) return ''
  const s = result.value.score
  return s >= SCORE_GOOD ? 'good' : s >= SCORE_MID ? 'mid' : 'bad'
})
</script>

<template>
  <section class="form-section">
    <h2>{{ t('final.h2') }}</h2>

    <template v-if="ready">
      <p class="ok-msg">{{ t('final.ready') }}</p>
    </template>
    <template v-else>
      <p class="review-title">{{ t('final.reviewTitle') }}</p>
      <ul class="issue-list">
        <li v-for="(issue, i) in issues" :key="i">{{ issue }}</li>
      </ul>
    </template>

    <div class="actions">
      <button class="btn-pdf" @click="exportPdf" :disabled="exporting">{{ t('final.download') }}</button>
      <button class="btn-docx" @click="exportDocx" :disabled="exporting">{{ t('final.downloadDoc') }}</button>
      <button class="secondary" @click="store.reset()">{{ t('final.restore') }}</button>
    </div>
  </section>

  <section class="form-section">
    <h2>{{ t('final.ats.h2') }}</h2>
    <small class="tip">{{ t('final.ats.tip') }}</small>
    <textarea v-model="jd" rows="6" :placeholder="t('final.ats.jdPh')"></textarea>
    <button @click="runAnalysis" :disabled="!jd.trim()">{{ t('final.ats.analyze') }}</button>

    <div v-if="result" class="ats-results">
      <div class="score-row">
        <div class="score-bar">
          <div class="score-fill" :class="scoreClass" :style="{ width: result.score + '%' }"></div>
        </div>
        <strong>{{ result.score }}/100</strong>
      </div>
      <small class="tip">
        {{ t('final.ats.coverage') }} {{ Math.round(result.coverage * 100) }}% ·
        {{ t('final.ats.completeness') }} {{ Math.round(result.completeness * 100) }}% ·
        {{ t('final.ats.quantified') }} {{ Math.round(result.quantified * 100) }}%
      </small>

      <template v-if="result.matched.length">
        <p class="kw-title">{{ t('final.ats.matched', { n: result.matched.length }) }}</p>
        <div class="chips">
          <span v-for="(k, i) in result.matched" :key="'m' + i" class="chip hit">{{ k }}</span>
        </div>
      </template>

      <template v-if="result.missing.length">
        <p class="kw-title">{{ t('final.ats.missing', { n: result.missing.length }) }}</p>
        <div class="chips">
          <span v-for="(k, i) in result.missing" :key="'x' + i" class="chip miss">{{ k }}</span>
        </div>
        <small class="tip">{{ t('final.ats.suggest') }}</small>
      </template>
      <p v-else-if="result.matched.length" class="ok-msg">{{ t('final.ats.all') }}</p>
    </div>
  </section>
</template>
