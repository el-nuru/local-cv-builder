<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useListOps } from '../../composables/listOps'

const store = useCvStore()
const { t } = useI18n()
const sections = store.profile.customSections
const { move, remove } = useListOps(sections)

function addSection() {
  sections.push({ title: '', content: '' })
  store.save()
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('custom.h2') }}</h2>
    <small class="tip">{{ t('custom.tip') }}</small>

    <div v-for="(sec, i) in sections" :key="i" class="card">
      <div class="card-head">
        <strong>{{ t('custom.n', { n: sections.length - i }) }}</strong>
        <div class="card-actions">
          <button type="button" class="mini" @click="move(i, -1)" :disabled="i === 0">↑</button>
          <button type="button" class="mini" @click="move(i, 1)" :disabled="i === sections.length - 1">↓</button>
          <button type="button" class="mini danger" @click="remove(i)">✕</button>
        </div>
      </div>
      <label>
        {{ t('custom.title') }}
        <input v-model="sec.title" @input="store.save" type="text" :placeholder="t('custom.titlePh')" />
      </label>
      <label>
        {{ t('custom.content') }}
        <textarea v-model="sec.content" @input="store.save" rows="5" :placeholder="t('custom.contentPh')"></textarea>
      </label>
      <label class="checkbox">
        <input type="checkbox" :checked="store.isHidden('custom:' + i)" @change="store.toggleSection('custom:' + i)" />
        {{ t('custom.hide') }}
      </label>
    </div>

    <button type="button" class="secondary" @click="addSection">{{ t('custom.add') }}</button>
  </section>
</template>
