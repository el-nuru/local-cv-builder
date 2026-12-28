<script setup>
import { ref } from 'vue'
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { importLinkedInPdf } from '../../utils/linkedinPdf'

const store = useCvStore()
const { t, locale } = useI18n()
const state = ref({ loading: false, error: '', done: '' })
const pendingFile = ref(null)

function onFile(e) {
  const file = e.target.files[0]
  e.target.value = ''
  if (file) pendingFile.value = file
}

function cancel() {
  pendingFile.value = null
}

async function confirm() {
  const file = pendingFile.value
  pendingFile.value = null
  if (!file) return
  state.value = { loading: true, error: '', done: '' }
  try {
    const data = await importLinkedInPdf(file)
    const counts = [
      data.work.length && `${data.work.length} ${t('import.count.work')}`,
      data.education.length && `${data.education.length} ${t('import.count.edu')}`,
      data.skills.length && `${data.skills.length} ${t('import.count.skills')}`,
      data.languages.length && `${data.languages.length} ${t('import.count.lang')}`,
    ].filter(Boolean)
    if (!counts.length && !data.basics.name) {
      state.value = { loading: false, error: t('import.error.parse'), done: '' }
      return
    }
    store.applyImport(data)
    state.value = {
      loading: false,
      error: '',
      done: t('import.done', { name: data.basics.name || '—', counts: counts.join(', ') }),
    }
  } catch (err) {
    state.value = { loading: false, error: t('import.error.read') + err.message, done: '' }
  }
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('import.h2') }}</h2>
    <small class="tip">{{ t('import.howto') }}</small>

    <input type="file" accept=".pdf" @change="onFile" :disabled="state.loading" />
    <p v-if="state.loading">{{ t('import.loading') }}</p>
    <p v-if="state.error" class="error-msg">{{ state.error }}</p>
    <p v-if="state.done" class="ok-msg">{{ state.done }}</p>

    <small class="tip">{{ t('import.warn') }}</small>
  </section>

  <div v-if="pendingFile" class="modal-overlay">
    <div class="modal">
      <h3>{{ t('import.modal.title') }}</h3>
      <p>{{ t('import.modal.body', { file: pendingFile.name }) }}</p>
      <p>{{ t('import.modal.undo') }}</p>
      <div class="actions">
        <button class="secondary" @click="cancel">{{ t('import.modal.no') }}</button>
        <button @click="confirm">{{ t('import.modal.yes') }}</button>
      </div>
    </div>
  </div>
</template>
