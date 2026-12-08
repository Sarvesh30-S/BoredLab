import type gsapType from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'

interface ScrollTriggerScopeContext {
  gsap: typeof gsapType
  ScrollTrigger: typeof ScrollTriggerType
  mm: gsap.MatchMedia
}

/**
 * Manages a component-scoped GSAP context + MatchMedia instance.
 * Automatically initializes on mount, cleans up all timelines and ScrollTriggers
 * on unmount, and skips scrubbed/non-essential motion when reduced-motion is set.
 */
export function useScrollTrigger(
  setup: (ctx: ScrollTriggerScopeContext) => void,
  options: { scope?: Ref<HTMLElement | null>; runOnReducedMotion?: boolean } = {},
) {
  const nuxtApp = useNuxtApp()
  const { reducedMotion } = useReducedMotion()

  let ctx: gsap.Context | null = null
  let mm: gsap.MatchMedia | null = null

  const init = () => {
    if (!import.meta.client) return
    if (reducedMotion.value && !options.runOnReducedMotion) return

    const gsap = nuxtApp.$gsap as typeof gsapType
    const ScrollTrigger = nuxtApp.$ScrollTrigger as typeof ScrollTriggerType
    if (!gsap || !ScrollTrigger) return

    cleanup()

    mm = gsap.matchMedia()
    ctx = gsap.context(() => {
      setup({ gsap, ScrollTrigger, mm: mm! })
    }, options.scope?.value ?? undefined)
  }

  const cleanup = () => {
    ctx?.revert()
    mm?.revert()
    ctx = null
    mm = null
  }

  const refresh = () => {
    if (!import.meta.client) return
    const ScrollTrigger = nuxtApp.$ScrollTrigger as typeof ScrollTriggerType | undefined
    ScrollTrigger?.refresh()
  }

  onMounted(async () => {
    await nextTick()
    init()
  })

  watch(reducedMotion, (isReduced) => {
    if (isReduced && !options.runOnReducedMotion) {
      cleanup()
    } else {
      init()
    }
  })

  onUnmounted(() => {
    cleanup()
  })

  return {
    refresh,
    cleanup,
  }
}
