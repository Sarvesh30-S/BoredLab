import type Lenis from 'lenis'

export function useLenis() {
  const nuxtApp = useNuxtApp()

  const getInstance = (): Lenis | null => {
    return (nuxtApp.$lenis as Lenis | null) ?? null
  }

  const start = () => {
    getInstance()?.start()
  }

  const stop = () => {
    getInstance()?.stop()
  }

  const scrollTo = (
    target: string | number | HTMLElement,
    options?: { immediate?: boolean; duration?: number; offset?: number; force?: boolean },
  ) => {
    const instance = getInstance()
    if (instance) {
      instance.scrollTo(target, options)
      return
    }
    if (!import.meta.client) return
    if (typeof target === 'number') {
      window.scrollTo({
        top: target,
        behavior: options?.immediate ? 'auto' : 'smooth',
      })
    } else if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({
        behavior: options?.immediate ? 'auto' : 'smooth',
      })
    } else {
      target.scrollIntoView({
        behavior: options?.immediate ? 'auto' : 'smooth',
      })
    }
  }

  return {
    getInstance,
    start,
    stop,
    scrollTo,
  }
}
