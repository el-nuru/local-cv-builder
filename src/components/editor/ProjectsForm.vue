<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useListOps } from '../../composables/listOps'
import SectionVisibility from './SectionVisibility.vue'

const store = useCvStore()
const { t } = useI18n()
const projects = store.profile.projects
const { move, remove } = useListOps(projects)

function addProject() {
  projects.push({
    name: '',
    role: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
  })
  store.save()
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('proj.h2') }}</h2>
    <small class="tip">{{ t('proj.tip') }}</small>

    <div v-for="(proj, i) in projects" :key="i" class="card">
      <div class="card-head">
        <strong>{{ t('proj.n', { n: projects.length - i }) }}</strong>
        <div class="card-actions">
          <button type="button" class="mini" @click="move(i, -1)" :disabled="i === 0">↑</button>
          <button type="button" class="mini" @click="move(i, 1)" :disabled="i === projects.length - 1">↓</button>
          <button type="button" class="mini danger" @click="remove(i)">✕</button>
        </div>
      </div>

      <label>
        {{ t('proj.name') }}
        <input v-model="proj.name" @input="store.save" type="text" />
      </label>
      <label>
        {{ t('proj.role') }}
        <input v-model="proj.role" @input="store.save" type="text" :placeholder="t('proj.rolePh')" />
      </label>
      <div class="row">
        <label>
          {{ t('proj.start') }}
          <input v-model="proj.startDate" @input="store.save" type="month" />
        </label>
        <label v-if="!proj.current">
          {{ t('proj.end') }}
          <input v-model="proj.endDate" @input="store.save" type="month" />
        </label>
      </div>
      <label class="checkbox">
        <input v-model="proj.current" @change="store.save" type="checkbox" />
        {{ t('proj.current') }}
      </label>
      <label>
        {{ t('proj.description') }}
        <textarea v-model="proj.description" @input="store.save" rows="4" :placeholder="t('proj.descPh')"></textarea>
      </label>
    </div>

    <button type="button" class="secondary" @click="addProject">{{ t('proj.add') }}</button>
    <SectionVisibility section-id="projects" />
  </section>
</template>
