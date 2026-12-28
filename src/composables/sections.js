import { useCvStore } from '../store/cv'

export function useSections() {
  const store = useCvStore()
  // Una sección se renderiza solo si tiene contenido Y no está marcada como oculta.
  const visible = (id, hasContent) => hasContent && !store.isHidden(id)
  return { visible }
}
