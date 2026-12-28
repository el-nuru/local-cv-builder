<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useListOps } from '../../composables/listOps'

const store = useCvStore()
const { t } = useI18n()
const education = store.profile.education
const { move, remove } = useListOps(education)

function addEdu() {
  education.push({ institution: '', area: '', studyType: '', startDate: '', endDate: '' })
  store.save()
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('edu.h2') }}</h2>

    <div v-for="(edu, i) in education" :key="i" class="card">
      <div class="card-head">
        <strong>{{ t('edu.n', { n: education.length - i }) }}</strong>
        <div class="card-actions">
          <button type="button" class="mini" @click="move(i, -1)" :disabled="i === 0">↑</button>
          <button type="button" class="mini" @click="move(i, 1)" :disabled="i === education.length - 1">↓</button>
          <button type="button" class="mini danger" @click="remove(i)">✕</button>
        </div>
      </div>

      <label>
        {{ t('edu.institution') }}
        <input v-model="edu.institution" @input="store.save" type="text" />
      </label>
      <div class="row">
        <label>
          {{ t('edu.degree') }}
          <input v-model="edu.studyType" @input="store.save" type="text" />
        </label>
        <label>
          {{ t('edu.area') }}
          <input v-model="edu.area" @input="store.save" type="text" />
        </label>
      </div>
      <div class="row">
        <label>
          {{ t('edu.start') }}
          <input v-model="edu.startDate" @input="store.save" type="month" />
        </label>
        <label>
          {{ t('edu.end') }}
          <input v-model="edu.endDate" @input="store.save" type="month" />
        </label>
      </div>
    </div>

    <button type="button" class="secondary" @click="addEdu">{{ t('edu.add') }}</button>
  </section>
</template>
