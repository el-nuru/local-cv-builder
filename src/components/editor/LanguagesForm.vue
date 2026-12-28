<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useListOps } from '../../composables/listOps'
import SectionVisibility from './SectionVisibility.vue'

const store = useCvStore()
const { t } = useI18n()
const languages = store.profile.languages
const { move, remove } = useListOps(languages)

function addLanguage() {
  languages.push({ language: '', fluency: 'conversational' })
  store.save()
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('lang.h2') }}</h2>

    <div v-for="(lang, i) in languages" :key="i" class="bullet-row">
      <input v-model="lang.language" @input="store.save" type="text" :placeholder="t('lang.ph')" />
      <select v-model="lang.fluency" @change="store.save">
        <option value="basic">{{ t('lang.basic') }}</option>
        <option value="medium">{{ t('lang.medium') }}</option>
        <option value="conversational">{{ t('lang.conversational') }}</option>
        <option value="native">{{ t('lang.native') }}</option>
      </select>
      <button type="button" class="mini" @click="move(i, -1)" :disabled="i === 0">↑</button>
      <button type="button" class="mini" @click="move(i, 1)" :disabled="i === languages.length - 1">↓</button>
      <button type="button" class="mini danger" @click="remove(i)">✕</button>
    </div>
    <button type="button" class="secondary" @click="addLanguage">{{ t('lang.add') }}</button>
    <SectionVisibility section-id="languages" />
  </section>
</template>
