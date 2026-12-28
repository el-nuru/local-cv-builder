import { useCvStore } from '../store/cv'

// Operaciones comunes de las listas del wizard: mover y borrar con persistencia.
export function useListOps(list) {
  const store = useCvStore()
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    store.save()
  }
  const remove = (i) => {
    list.splice(i, 1)
    store.save()
  }
  return { move, remove }
}
