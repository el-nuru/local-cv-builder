<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { generateDraft } from '../../utils/coverLetter'

const store = useCvStore()
const { t } = useI18n()
const cl = store.profile.coverLetter

function generate() {
  cl.body = generateDraft(store.profile, cl.company, cl.position, t)
  store.save()
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('letter.h2') }}</h2>
    <small class="tip">{{ t('letter.tip') }}</small>

    <div class="row">
      <label>
        {{ t('letter.company') }}
        <input v-model="cl.company" @input="store.save" type="text" />
      </label>
      <label>
        {{ t('letter.manager') }}
        <input v-model="cl.hiringManager" @input="store.save" type="text" :placeholder="t('letter.managerPh')" />
      </label>
    </div>
    <label>
      {{ t('letter.position') }}
      <input v-model="cl.position" @input="store.save" type="text" />
    </label>
    <label>
      {{ t('letter.body') }}
      <textarea v-model="cl.body" @input="store.save" rows="12" :placeholder="t('letter.bodyPh')"></textarea>
    </label>

    <div class="actions">
      <button class="secondary" @click="generate">{{ t('letter.generate') }}</button>
    </div>

    <label class="checkbox">
      <input type="checkbox" v-model="store.profile.meta.printLetter" @change="store.save" />
      {{ t('letter.include') }}
    </label>
    <small class="tip">{{ t('letter.tip2') }}</small>
  </section>
</template>
