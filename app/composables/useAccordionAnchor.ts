/**
 * Keeps a clicked accordion row on screen while panels open and close.
 *
 * Opening one row closes the one above it, which can remove several screens of
 * content over the reader's head. The row is held in place every frame of the
 * animation, and when it opens it glides to just under the header so its
 * details start in view.
 */
const HOLD_MS = 900
const GLIDE_MS = 620
/** Clears the fixed header */
const TOP_OFFSET = 72

export function useAccordionAnchor() {
  const nuxtApp = useNuxtApp()
  const { getInstance } = useLenis()
  let release: (() => void) | null = null

  const holdRow = (row: HTMLElement, opening: boolean) => {
    release?.()
    const gsap = nuxtApp.$gsap
    if (!gsap) return

    // Drop any smooth-scroll still running so it does not pull the other way.
    const lenis = getInstance()
    if (lenis?.isScrolling) {
      lenis.stop()
      lenis.start()
    }

    const root = document.documentElement
    const from = row.getBoundingClientRect().top
    const to = opening ? TOP_OFFSET : from
    const glide = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : GLIDE_MS
    const began = performance.now()

    const step = () => {
      const elapsed = performance.now() - began
      const t = Math.min(1, elapsed / glide)
      const wanted = from + (to - from) * (1 - (1 - t) ** 3)
      const drift = row.getBoundingClientRect().top - wanted
      if (Math.abs(drift) >= 0.5) window.scrollTo({ top: window.scrollY + drift, behavior: 'instant' })
      if (elapsed >= HOLD_MS) release?.()
    }

    // The reader always wins: any scroll input lets go.
    const inputs = ['wheel', 'touchmove', 'keydown'] as const
    const letGo = () => release?.()
    release = () => {
      release = null
      gsap.ticker.remove(step)
      inputs.forEach((type) => window.removeEventListener(type, letGo))
      root.style.overflowAnchor = ''
    }

    root.style.overflowAnchor = 'none'
    inputs.forEach((type) => window.addEventListener(type, letGo, { passive: true }))
    // The ticker runs listeners after its tweens, so panel heights are current.
    gsap.ticker.add(step)
  }

  onBeforeUnmount(() => release?.())

  return { holdRow }
}
