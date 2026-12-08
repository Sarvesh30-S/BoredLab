export function usePreloader() {
  const isDone = useState<boolean>('preloader:done', () => false)
  const isHeroVisible = useState<boolean>('preloader:hero-visible', () => false)

  const markHeroVisible = () => {
    isHeroVisible.value = true
  }

  const markDone = () => {
    isDone.value = true
  }

  const reset = () => {
    isDone.value = false
    isHeroVisible.value = false
  }

  return {
    isDone: readonly(isDone),
    isHeroVisible: readonly(isHeroVisible),
    markHeroVisible,
    markDone,
    reset,
  }
}
