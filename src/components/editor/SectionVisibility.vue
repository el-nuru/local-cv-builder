<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'

defineProps({
  sectionId: { type: String, required: true },
})

const store = useCvStore()
const { t } = useI18n()
</script>

<template>
  <label class="checkbox">
    <input type="checkbox" :checked="store.isHidden(sectionId)" @change="store.toggleSection(sectionId)" />
    {{ t('skills.hide') }}
  </label>
</template>
