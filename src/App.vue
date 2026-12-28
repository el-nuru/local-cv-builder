<script setup>
import { ref, computed } from 'vue'
import { useCvStore } from './store/cv'
import { useI18n, SUPPORTED_LOCALES } from './i18n'
import { templates } from './components/templates'
import BasicsForm from './components/editor/BasicsForm.vue'
import WorkForm from './components/editor/WorkForm.vue'
import EducationForm from './components/editor/EducationForm.vue'
import SkillsForm from './components/editor/SkillsForm.vue'
import SoftwareForm from './components/editor/SoftwareForm.vue'
import LanguagesForm from './components/editor/LanguagesForm.vue'
import ProjectsForm from './components/editor/ProjectsForm.vue'
import CustomSectionsForm from './components/editor/CustomSectionsForm.vue'
import ImportStep from './components/editor/ImportStep.vue'
import CoverLetterForm from './components/editor/CoverLetterForm.vue'
import AiStep from './components/editor/AiStep.vue'
import FinalStep from './components/editor/FinalStep.vue'
import Letter from './components/templates/Letter.vue'

const store = useCvStore()
const { locale, t, setLocale } = useI18n()
const activeTemplate = computed(() => templates[store.template]?.component ?? templates.classic.component)

// En pantallas pequeñas: pestañas Editar / Previa
const mobileTab = ref('edit')

const steps = computed(() => [
  { id: 'basics', label: t('step.basics'), component: BasicsForm },
  { id: 'work', label: t('step.work'), component: WorkForm },
  { id: 'education', label: t('step.education'), component: EducationForm },
  { id: 'skills', label: t('step.skills'), component: SkillsForm },
  { id: 'software', label: t('step.software'), component: SoftwareForm },
  { id: 'languages', label: t('step.languages'), component: LanguagesForm },
  { id: 'projects', label: t('step.projects'), component: ProjectsForm },
  { id: 'custom', label: t('step.custom'), component: CustomSectionsForm },
  { id: 'letter', label: t('step.letter'), component: CoverLetterForm },
  { id: 'ai', label: t('step.ai'), component: AiStep },
  { id: 'final', label: t('step.final'), component: FinalStep },
])

const stepIndex = ref(0)
const currentStep = computed(() => steps.value[stepIndex.value])
const isFirst = computed(() => stepIndex.value === 0)
const isLast = computed(() => stepIndex.value === steps.value.length - 1)

// La carta se muestra/imprime solo si tiene cuerpo y el toggle está activo.
const showLetter = computed(
  () => store.profile.coverLetter.body.trim() && store.profile.meta.printLetter,
)

function next() {
  if (!isLast.value) stepIndex.value++
}
function prev() {
  if (!isFirst.value) stepIndex.value--
}
</script>

<template>
  <div class="app">
    <nav class="mobile-tabs no-print">
      <button :class="{ active: mobileTab === 'edit' }" @click="mobileTab = 'edit'">{{ t('app.tabEdit') }}</button>
      <button :class="{ active: mobileTab === 'preview' }" @click="mobileTab = 'preview'">{{ t('app.tabPreview') }}</button>
    </nav>

    <aside class="editor no-print" :class="{ 'mobile-hidden': mobileTab === 'preview' }">
      <div class="editor-head">
        <h1>CV Builder</h1>
        <div class="lang-switch">
          <button v-for="l in SUPPORTED_LOCALES" :key="l"
            :class="{ active: locale === l }"
            @click="setLocale(l)">{{ l.toUpperCase() }}</button>
        </div>
      </div>

      <div class="template-picker">
        <span>{{ t('app.template') }}</span>
        <button v-for="(t2, id) in templates" :key="id"
          :class="{ active: store.template === id }"
          @click="store.setTemplate(id)">
          {{ t(t2.nameKey) }}
        </button>
      </div>

      <details class="import-box">
        <summary>{{ t('app.import') }}</summary>
        <ImportStep />
      </details>

      <nav class="wizard-nav">
        <button v-for="(s, i) in steps" :key="s.id"
          class="wizard-step"
          :class="{ active: i === stepIndex }"
          @click="stepIndex = i">
          {{ s.label }}
        </button>
      </nav>

      <div class="wizard-body">
        <component :is="currentStep.component" />
      </div>

      <div class="wizard-footer">
        <button class="secondary" @click="prev" :disabled="isFirst">{{ t('app.prev') }}</button>
        <button @click="next" :disabled="isLast">{{ t('app.next') }}</button>
      </div>
    </aside>

    <main class="preview" :class="{ 'mobile-hidden': mobileTab === 'edit' }">
      <div class="page">
        <component :is="activeTemplate" :profile="store.profile" />
      </div>
      <div v-if="showLetter" class="page letter-page">
        <Letter :profile="store.profile" />
      </div>
    </main>
  </div>
</template>
