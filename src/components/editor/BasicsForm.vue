<script setup>
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'

const store = useCvStore()
const { t } = useI18n()
const b = store.profile.basics

function onPhoto(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    b.photo = reader.result
    store.save()
  }
  reader.readAsDataURL(file)
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('basics.h2') }}</h2>

    <label>
      {{ t('basics.photo') }}
      <small class="tip">{{ t('basics.photoTip') }}</small>
    </label>
    <div class="photo-row">
      <img v-if="b.photo" :src="b.photo" class="photo-preview" alt="" />
      <div v-else class="photo-preview empty">{{ t('basics.photoEmpty') }}</div>
      <input type="file" accept="image/*" @change="onPhoto" />
      <button v-if="b.photo" type="button" class="mini danger" @click="b.photo = ''; store.save()">{{ t('basics.photoRemove') }}</button>
    </div>

    <label>
      {{ t('basics.name') }}
      <input v-model="b.name" @input="store.save" type="text" />
    </label>
    <label>
      {{ t('basics.label') }}
      <input v-model="b.label" @input="store.save" type="text" :placeholder="t('basics.labelPh')" />
    </label>
    <div class="row">
      <label>
        {{ t('basics.email') }}
        <input v-model="b.email" @input="store.save" type="email" />
      </label>
      <label>
        {{ t('basics.phone') }}
        <input v-model="b.phone" @input="store.save" type="tel" />
      </label>
    </div>
    <label>
      {{ t('basics.location') }}
      <input v-model="b.location" @input="store.save" type="text" :placeholder="t('basics.locationPh')" />
    </label>
    <div class="row">
      <label>
        {{ t('basics.linkedin') }}
        <input v-model="b.linkedin" @input="store.save" type="url" :placeholder="t('basics.linkedinPh')" />
      </label>
      <label>
        {{ t('basics.github') }}
        <input v-model="b.github" @input="store.save" type="url" :placeholder="t('basics.githubPh')" />
      </label>
    </div>
    <label>
      {{ t('basics.website') }}
      <input v-model="b.website" @input="store.save" type="url" :placeholder="t('basics.websitePh')" />
    </label>
    <label>
      {{ t('basics.summary') }}
      <textarea v-model="b.summary" @input="store.save" rows="5" :placeholder="t('basics.summaryPh')"></textarea>
    </label>
  </section>
</template>
