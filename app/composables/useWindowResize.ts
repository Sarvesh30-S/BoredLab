export function useWindowResize(callback: () => void) {
  let rafId: number | null = null

  const onResize = () => {
    if (rafId !== null) cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(() => {
      callback()
      rafId = null
    })
  }

  onMounted(() => {
    if (!import.meta.client) return
    window.addEventListener('resize', onResize, { passive: true })
  })

  onUnmounted(() => {
    if (!import.meta.client) return
    window.removeEventListener('resize', onResize)
    if (rafId !== null) cancelAnimationFrame(rafId)
  })
}
