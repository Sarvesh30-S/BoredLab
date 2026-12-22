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

  // keepPose: stop everything but leave the elements as they are on screen.
  const cleanup = (keepPose = false) => {
    if (keepPose) {
      ctx?.kill(false)
      mm?.kill(false)
    } else {
      ctx?.revert()
      mm?.revert()
    }
    ctx = null
    mm = null
  }

  const refresh = () => {
    if (!import.meta.client) return
    const ScrollTrigger = nuxtApp.$ScrollTrigger as typeof ScrollTriggerType | undefined
    ScrollTrigger?.refresh()
  }

  let transitionTimer = 0
  let unmounted = false

  const isPageTransitioning = useState<boolean>('boredlab-page-transitioning', () => false)

  onMounted(async () => {
    await nextTick()
    if (unmounted) return
    if (isPageTransitioning.value || document.querySelector('.page-enter-active')) {
      let started = false
      const start = () => {
        if (started || unmounted) return
        started = true
        window.clearTimeout(transitionTimer)
        init()
      }
      nuxtApp.hooks.hookOnce('page:transition:finish', start)
      transitionTimer = window.setTimeout(start, 1000)
      return
    }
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
    unmounted = true
    window.clearTimeout(transitionTimer)
    // Unmounted by a page change, the DOM stays visible until the transition ends.
    cleanup(isPageTransitioning.value)
  })

  return {
    refresh,
    cleanup,
  }
}
