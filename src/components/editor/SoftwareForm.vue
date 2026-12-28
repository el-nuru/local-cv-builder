<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useCvFormat } from '../../composables/cvFormat'
import { useListOps } from '../../composables/listOps'
import SectionVisibility from './SectionVisibility.vue'

const store = useCvStore()
const { t } = useI18n()
const software = store.profile.software
const { stars } = useCvFormat()
const { move, remove } = useListOps(software)

function setLevel(item, n) {
  item.level = item.level === n ? 0 : n
  store.save()
}

function addSoftware() {
  software.push({ name: '', level: 3 })
  store.save()
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('soft.h2') }}</h2>
    <small class="tip">{{ t('soft.tip') }}</small>

    <div v-for="(item, i) in software" :key="i" class="card">
      <div class="card-head">
        <button type="button" class="stars" :title="'★'.repeat(item.level || 0)">{{ stars(item.level || 0) }}</button>
        <div class="card-actions">
          <button type="button" class="mini" @click="move(i, -1)" :disabled="i === 0">↑</button>
          <button type="button" class="mini" @click="move(i, 1)" :disabled="i === software.length - 1">↓</button>
          <button type="button" class="mini danger" @click="remove(i)">✕</button>
        </div>
      </div>
      <input v-model="item.name" @input="store.save" type="text" :placeholder="t('soft.ph')" />
      <div class="star-input">
        <button v-for="n in 5" :key="n" type="button" :class="{ on: n <= item.level }" @click="setLevel(item, n)">
          {{ n <= item.level ? '★' : '☆' }}
        </button>
      </div>
    </div>

    <button type="button" class="secondary" @click="addSoftware">{{ t('soft.add') }}</button>
    <SectionVisibility section-id="software" />
  </section>
</template>
