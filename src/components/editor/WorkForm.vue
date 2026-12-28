<script setup>
import { reactive } from 'vue'
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useListOps } from '../../composables/listOps'
import { exampleBullets } from '../../data/examples'

const store = useCvStore()
const { t } = useI18n()
const work = store.profile.work
const { move, remove } = useListOps(work)

const state = reactive({ exampleTitle: '' })

function addJob() {
  work.push({
    company: '',
    position: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    summary: '',
    highlights: [''],
  })
  store.save()
}

function addHighlight(job) {
  job.highlights.push('')
  store.save()
}

function removeHighlight(job, j) {
  job.highlights.splice(j, 1)
  store.save()
}

function insertExample(job) {
  const bullets = exampleBullets[state.exampleTitle]
  if (!bullets) return
  const next = bullets.find((b) => !job.highlights.includes(b))
  if (next) {
    job.highlights.push(next)
    store.save()
  }
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('work.h2') }}</h2>

    <div v-for="(job, i) in work" :key="i" class="card">
      <div class="card-head">
        <strong>{{ t('work.job', { n: work.length - i }) }}</strong>
        <div class="card-actions">
          <button type="button" class="mini" @click="move(i, -1)" :disabled="i === 0">↑</button>
          <button type="button" class="mini" @click="move(i, 1)" :disabled="i === work.length - 1">↓</button>
          <button type="button" class="mini danger" @click="remove(i)">✕</button>
        </div>
      </div>

      <label>
        {{ t('work.company') }}
        <input v-model="job.company" @input="store.save" type="text" />
      </label>
      <label>
        {{ t('work.position') }}
        <input v-model="job.position" @input="store.save" type="text" />
        <small class="tip">{{ t('work.positionTip') }}</small>
      </label>
      <label>
        {{ t('work.location') }}
        <input v-model="job.location" @input="store.save" type="text" :placeholder="t('work.locationPh')" />
      </label>
      <div class="row">
        <label>
          {{ t('work.start') }}
          <input v-model="job.startDate" @input="store.save" type="month" />
        </label>
        <label v-if="!job.current">
          {{ t('work.end') }}
          <input v-model="job.endDate" @input="store.save" type="month" />
        </label>
      </div>
      <label class="checkbox">
        <input v-model="job.current" @change="store.save" type="checkbox" />
        {{ t('work.current') }}
      </label>
      <label>
        {{ t('work.roleSummary') }}
        <textarea v-model="job.summary" @input="store.save" rows="2"></textarea>
      </label>

      <label>{{ t('work.highlights') }}</label>
      <small class="tip">{{ t('work.highlightsTip') }}</small>
      <div v-for="(h, j) in job.highlights" :key="j" class="bullet-row">
        <input v-model="job.highlights[j]" @input="store.save" type="text" :placeholder="t('work.highlightPh')" />
        <button type="button" class="mini danger" @click="removeHighlight(job, j)">✕</button>
      </div>
      <button type="button" class="mini" @click="addHighlight(job)">{{ t('work.addHighlight') }}</button>

      <div class="example-row">
        <select v-model="state.exampleTitle">
          <option value="" disabled>{{ t('work.examplePh') }}</option>
          <option v-for="(_, title) in exampleBullets" :key="title" :value="title">{{ title }}</option>
        </select>
        <button type="button" class="mini" @click="insertExample(job)" :disabled="!state.exampleTitle">
          {{ t('work.insert') }}
        </button>
      </div>
    </div>

    <button type="button" class="secondary" @click="addJob">{{ t('work.addJob') }}</button>
  </section>
</template>
