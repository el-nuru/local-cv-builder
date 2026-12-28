<script setup>
import { ref, computed } from 'vue'
import { useCvStore } from '../../store/cv'
import { useI18n } from '../../i18n'
import { callAI, extractJson, buildSettings, providerDefaults, PROVIDER_MODELS, KIMI_MODES, formatApiError, classifyApiError } from '../../utils/ai'

const store = useCvStore()
const { t } = useI18n()

const SETTINGS_KEY = 'cv-builder:ai-settings'
const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')

const provider = ref(saved.provider === 'kimicode' ? 'kimi' : saved.provider || 'kimi')
// Kimi tiene dos sistemas; la elección entre ellos vive en Avanzado.
const kimiMode = ref(saved.kimiMode || 'subscription')
// Keys guardadas por ranura: 'kimi' (plataforma Moonshot) y 'kimicode' (suscripción Kimi Code).
const keys = ref(saved.keys || { kimi: saved.apiKey || '', kimicode: '', gpt: '', claude: '' })
const customUrl = ref(saved.customUrl || '')
const model = ref(saved.model || '')
const ollamaModels = ref([])
const remoteModels = ref([])

// Ranura de key activa según proveedor + modo Kimi (null = modo sin key)
const keySlot = computed(() =>
  provider.value === 'kimi' ? KIMI_MODES[kimiMode.value].keySlot : provider.value,
)

// La key mostrada/editada es la de la ranura activa
const apiKey = computed({
  get: () => (keySlot.value && keys.value[keySlot.value]) || '',
  set: (v) => {
    if (!keySlot.value) return
    keys.value[keySlot.value] = v
    persist()
  },
})

// URL efectiva: Kimi depende del modo; el resto, la canónica salvo custom de Avanzado.
const baseUrl = computed(() => {
  if (provider.value === 'kimi') return KIMI_MODES[kimiMode.value].baseUrl
  return customUrl.value.trim() || providerDefaults(provider.value).baseUrl
})

// Modelos reales del proveedor vía GET /models (cuando CORS lo permite).
async function refreshRemoteModels() {
  remoteModels.value = []
  if (!apiKey.value.trim() || provider.value === 'claude') return
  try {
    const res = await fetch(`${baseUrl.value}/models`, {
      headers: { Authorization: `Bearer ${apiKey.value.trim()}` },
    })
    if (!res.ok) return
    const data = await res.json()
    const names = (data.data || []).map((m) => m.id).sort()
    if (names.length) remoteModels.value = names
  } catch {
    // sin conexión o CORS: lista estática
  }
}

const modelOptions = computed(() => {
  if (provider.value === 'kimi') {
    const list = KIMI_MODES[kimiMode.value].models
    return list.includes(model.value) ? list : [model.value, ...list]
  }
  const remote = provider.value === 'ollama' ? ollamaModels.value : remoteModels.value
  if (remote.length) return remote
  const base = PROVIDER_MODELS[provider.value] || []
  return base.includes(model.value) ? base : [model.value, ...base]
})

function resetModel() {
  model.value =
    provider.value === 'kimi'
      ? KIMI_MODES[kimiMode.value].defaultModel
      : providerDefaults(provider.value).model
}
resetModel()
refreshRemoteModels()

const jd = ref('')
const state = ref({ loading: false, testing: false, error: '', done: '' })
const backup = ref(null)

const needsKey = computed(() => provider.value !== 'ollama')

const effective = computed(() => {
  const s = buildSettings(provider.value, apiKey.value, baseUrl.value, model.value)
  const modeTemp = KIMI_MODES[kimiMode.value].temperature
  if (provider.value === 'kimi' && modeTemp != null) s.temperature = modeTemp
  return s
})

function onConfigChange() {
  resetModel()
  persist()
  refreshRemoteModels()
}

function persist() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({
    provider: provider.value,
    kimiMode: kimiMode.value,
    keys: keys.value,
    customUrl: customUrl.value,
    model: model.value,
  }))
}

function profileSnapshot() {
  const p = store.profile
  return JSON.stringify({ summary: p.basics.summary, work: p.work.map((j) => ({ position: j.position, summary: j.summary, highlights: j.highlights })), letter: p.coverLetter.body })
}

function restore() {
  if (!backup.value) return
  const b = JSON.parse(backup.value)
  store.profile.basics.summary = b.summary
  b.work.forEach((w, i) => {
    if (store.profile.work[i]) {
      store.profile.work[i].summary = w.summary
      store.profile.work[i].highlights = w.highlights
    }
  })
  store.profile.coverLetter.body = b.letter
  store.save()
  backup.value = null
  state.value = { loading: false, testing: false, error: '', done: t('ai.undone') }
}

// Texto de error listo para mostrar: mensaje limpio + pista accionable si es un error conocido.
function errorText(err) {
  const kind = classifyApiError(err)
  const base = formatApiError(err)
  if (kind === 'noBalance') return base + ' — ' + t('ai.errNoBalance')
  if (kind === 'badKey') return base + ' — ' + t('ai.errBadKey')
  return base
}

async function testConnection() {
  state.value = { loading: false, testing: true, error: '', done: '' }
  try {
    await callAI(effective.value, [{ role: 'user', content: 'Say "ok"' }])
    state.value = { loading: false, testing: false, error: '', done: t('ai.testOk') }
  } catch (err) {
    state.value = { loading: false, testing: false, error: t('ai.testFail') + ' ' + errorText(err), done: '' }
  }
}

async function tailorCv() {
  if (!jd.value.trim()) return
  backup.value = backup.value || profileSnapshot()
  state.value = { loading: true, testing: false, error: '', done: '' }
  const p = store.profile
  const payload = {
    name: p.basics.name,
    title: p.basics.label,
    current_summary: p.basics.summary,
    work: p.work.map((j, i) => ({
      index: i,
      position: j.position,
      company: j.company,
      summary: j.summary,
      highlights: j.highlights,
    })),
    job_description: jd.value,
  }
  const messages = [
    {
      role: 'system',
      content:
        'You are an expert CV writer. You adapt CVs to job descriptions. ' +
        'Rules: never invent employers, dates, degrees or metrics; reuse only facts present in the input. ' +
        'Rewrite in the same language as the job description. Output STRICT JSON: ' +
        '{"summary": string, "work": [{"index": number, "highlights": string[]}]}. ' +
        '3-4 bullets per work entry, each starting with an action verb, quantified only if the input supports it.',
    },
    { role: 'user', content: JSON.stringify(payload) },
  ]
  try {
    const raw = await callAI(effective.value, messages, { json: true })
    const out = extractJson(raw)
    if (out.summary) store.profile.basics.summary = out.summary
    for (const w of out.work || []) {
      const job = store.profile.work[w.index]
      if (job && Array.isArray(w.highlights) && w.highlights.length) job.highlights = w.highlights
    }
    store.save()
    state.value = { loading: false, testing: false, error: '', done: t('ai.cvDone') }
  } catch (err) {
    state.value = { loading: false, testing: false, error: t('ai.error') + ' ' + errorText(err), done: '' }
  }
}

async function writeLetter() {
  if (!jd.value.trim()) return
  backup.value = backup.value || profileSnapshot()
  state.value = { loading: true, testing: false, error: '', done: '' }
  const p = store.profile
  const messages = [
    {
      role: 'system',
      content:
        'You are an expert cover letter writer. Write a concise cover letter (max 250 words) in the same language as the job description. ' +
        'Use only facts from the profile provided. Plain text, no headers.',
    },
    {
      role: 'user',
      content: JSON.stringify({
        name: p.basics.name,
        title: p.basics.label,
        summary: p.basics.summary,
        top_skills: [...p.software, ...p.skills].map((s) => s.name).slice(0, 6),
        recent: p.work.slice(0, 2).map((j) => ({ position: j.position, company: j.company, highlights: j.highlights })),
        job_description: jd.value,
      }),
    },
  ]
  try {
    const text = await callAI(effective.value, messages)
    store.profile.coverLetter.body = text.trim()
    store.save()
    state.value = { loading: false, testing: false, error: '', done: t('ai.letterDone') }
  } catch (err) {
    state.value = { loading: false, testing: false, error: t('ai.error') + ' ' + errorText(err), done: '' }
  }
}
</script>

<template>
  <section class="form-section">
    <h2>{{ t('ai.h2') }}</h2>
    <small class="tip">{{ t('ai.tip') }}</small>

    <div class="row">
      <label>
        {{ t('ai.provider') }}
        <select v-model="provider" @change="onConfigChange">
          <option value="kimi">Kimi</option>
          <option value="claude">Claude (Anthropic)</option>
          <option value="gpt">GPT (OpenAI)</option>
          <option value="ollama">{{ t('ai.ollama') }}</option>
        </select>
      </label>
      <label>
        {{ t('ai.model') }}
        <select v-model="model" @change="persist">
          <option v-for="m in modelOptions" :key="m" :value="m">{{ m }}</option>
        </select>
      </label>
    </div>
    <label v-if="needsKey">
      API key
      <input v-model="apiKey" @input="refreshRemoteModels()" type="password" autocomplete="off" placeholder="sk-…" />
      <small v-if="provider === 'kimi' && kimiMode === 'subscription'" class="tip">{{ t('ai.keyHintKimicode') }}</small>
    </label>

    <details class="advanced-box">
      <summary>{{ t('ai.advanced') }}</summary>
      <div v-if="provider === 'kimi'" class="key-toggle">
        <span>{{ t('ai.kimiConnection') }}</span>
        <button type="button" :class="{ active: kimiMode === 'subscription' }" @click="kimiMode = 'subscription'; onConfigChange()">{{ t('ai.kimicode') }}</button>
        <button type="button" :class="{ active: kimiMode === 'platform' }" @click="kimiMode = 'platform'; onConfigChange()">Moonshot API</button>
      </div>
      <label v-if="provider !== 'kimi'">
        Base URL
        <input v-model="customUrl" @input="persist" type="text" :placeholder="providerDefaults(provider).baseUrl" />
      </label>
      <small v-if="provider !== 'kimi'" class="tip">{{ t('ai.advancedTip') }}</small>
    </details>

    <div class="actions">
      <button class="secondary" @click="testConnection" :disabled="state.testing || (needsKey && !apiKey.trim())">
        {{ state.testing ? t('ai.testing') : t('ai.test') }}
      </button>
    </div>

    <label>
      {{ t('ai.jd') }}
      <textarea v-model="jd" rows="6" :placeholder="t('final.ats.jdPh')"></textarea>
    </label>

    <div class="actions">
      <button @click="tailorCv" :disabled="state.loading || !jd.trim()">{{ t('ai.tailor') }}</button>
      <button class="secondary" @click="writeLetter" :disabled="state.loading || !jd.trim()">{{ t('ai.letter') }}</button>
      <button v-if="backup" class="secondary" @click="restore">{{ t('ai.undo') }}</button>
    </div>

    <p v-if="state.loading">{{ t('ai.working') }}</p>
    <p v-if="state.error" class="error-msg">{{ state.error }}</p>
    <p v-if="state.done" class="ok-msg">{{ state.done }}</p>
  </section>
</template>
