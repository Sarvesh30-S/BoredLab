export function useReducedMotion() {
  const reducedMotion = ref(false)
  let mql: MediaQueryList | null = null

  const update = () => {
    reducedMotion.value = mql?.matches ?? false
  }

  onMounted(() => {
    if (!import.meta.client || typeof window.matchMedia !== 'function') return
    mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    update()
    mql.addEventListener('change', update)
  })

  onUnmounted(() => {
    mql?.removeEventListener('change', update)
    mql = null
  })

  return {
    reducedMotion: readonly(reducedMotion),
  }
}
