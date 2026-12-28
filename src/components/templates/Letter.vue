<script setup>
import { computed } from 'vue'
import { useI18n } from '../../i18n'

const props = defineProps({
  profile: { type: Object, required: true },
})

const { t, locale } = useI18n()

const cl = computed(() => props.profile.coverLetter)
const b = computed(() => props.profile.basics)

const today = new Date().toLocaleDateString(
  locale.value === 'en' ? 'en-US' : locale.value === 'ja' ? 'ja-JP' : 'es-ES',
  { year: 'numeric', month: 'long', day: 'numeric' },
)

const subject = computed(() => {
  if (cl.value.position) return `${t('letter.subject')} — ${t('letter.for', { position: cl.value.position })}`
  return t('letter.subject')
})
</script>

<template>
  <div class="letter">
    <header class="letter-head">
      <div>
        <strong>{{ b.name }}</strong>
        <p>{{ b.label }}</p>
      </div>
      <div class="letter-contact">
        <p v-if="b.email">{{ b.email }}</p>
        <p v-if="b.phone">{{ b.phone }}</p>
        <p v-if="b.location">{{ b.location }}</p>
      </div>
    </header>

    <p class="letter-date">{{ today }}</p>

    <div class="letter-recipient" v-if="cl.company || cl.hiringManager">
      <p v-if="cl.hiringManager">{{ cl.hiringManager }}</p>
      <p v-if="cl.company">{{ cl.company }}</p>
    </div>

    <p class="letter-subject">{{ subject }}</p>

    <div class="letter-body">{{ cl.body }}</div>

    <p class="letter-sign">{{ t('letter.sign') }}</p>
    <p class="letter-name">{{ b.name }}</p>
  </div>
</template>

<style scoped>
.letter {
  font-family: 'Segoe UI', Calibri, Arial, sans-serif;
  color: #1f2937;
  font-size: 10.5pt;
  line-height: 1.55;
}
.letter-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 2px solid #2563eb;
  padding-bottom: 8px;
  margin-bottom: 14px;
}
.letter-head strong {
  font-size: 14pt;
}
.letter-head p {
  margin: 2px 0;
}
.letter-contact {
  text-align: right;
  font-size: 9pt;
  color: #4b5563;
}
.letter-date {
  color: #4b5563;
  margin: 0 0 12px;
}
.letter-recipient p {
  margin: 0;
}
.letter-subject {
  font-weight: 600;
  margin: 14px 0;
}
.letter-body {
  white-space: pre-line;
}
.letter-sign {
  margin: 18px 0 0;
}
.letter-name {
  font-weight: 600;
  margin: 2px 0 0;
}
</style>
