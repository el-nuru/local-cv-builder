<script setup>
import { computed } from 'vue'
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { useListOps } from '../../composables/listOps'
import { skillSuggestions } from '../../data/examples'
import SectionVisibility from './SectionVisibility.vue'

const store = useCvStore()
const { t } = useI18n()
const skills = store.profile.skills
const { move, remove } = useListOps(skills)

const usedNames = computed(() => new Set(skills.map((s) => s.name)))
const availableSuggestions = computed(() => skillSuggestions.filter((s) => !usedNames.value.has(s)))

function addSkill(name = '') {
  skills.push({ name, level: '' })
  store.save()
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('skills.h2') }}</h2>
    <small class="tip">{{ t('skills.tip') }}</small>

    <div v-for="(skill, i) in skills" :key="i" class="bullet-row">
      <input v-model="skill.name" @input="store.save" type="text" :placeholder="t('skills.ph')" />
      <button type="button" class="mini" @click="move(i, -1)" :disabled="i === 0">↑</button>
      <button type="button" class="mini" @click="move(i, 1)" :disabled="i === skills.length - 1">↓</button>
      <button type="button" class="mini danger" @click="remove(i)">✕</button>
    </div>

    <div class="chips">
      <button v-for="s in availableSuggestions" :key="s" type="button" class="chip" @click="addSkill(s)">
        + {{ s }}
      </button>
    </div>

    <SectionVisibility section-id="skills" />
  </section>
</template>
