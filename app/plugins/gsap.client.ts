import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

export default defineNuxtPlugin((nuxtApp) => {
  gsap.registerPlugin(ScrollTrigger, CustomEase)

  CustomEase.create('expoOut', '0.19, 1, 0.22, 1')
  CustomEase.create('pageOut', '0.44, 0.14, 0.28, 1')

  gsap.defaults({
    ease: 'power2.out',
  })

  gsap.registerEffect({
    name: 'blink',
    extendTimeline: true,
    defaults: { hasClearProps: false },
    effect: (targets: gsap.TweenTarget, config: { hasClearProps?: boolean }) =>
      gsap
        .timeline()
        .set(targets, { opacity: 0 }, 0)
        .set(targets, { opacity: 1 }, 0.09)
        .set(targets, { opacity: 0 }, 0.15)
        .set(targets, { opacity: 1, clearProps: config.hasClearProps ? 'opacity' : '' }, 0.21),
  })

  gsap.registerEffect({
    name: 'blinkOnce',
    extendTimeline: true,
    defaults: { hasClearProps: false },
    effect: (targets: gsap.TweenTarget, config: { hasClearProps?: boolean }) =>
      gsap
        .timeline()
        .set(targets, { opacity: 0 }, 0)
        .set(targets, { opacity: 1, clearProps: config.hasClearProps ? 'opacity' : '' }, 0.09),
  })

  gsap.registerEffect({
    name: 'blinkIn',
    extendTimeline: true,
    defaults: { hasClearProps: false },
    effect: (targets: gsap.TweenTarget, config: { hasClearProps?: boolean }) =>
      gsap
        .timeline()
        .set(targets, { opacity: 0 }, 0)
        .set(targets, { opacity: 1 }, 0.09)
        .set(targets, { opacity: 0 }, 0.15)
        .set(targets, { opacity: 1, clearProps: config.hasClearProps ? 'opacity' : '' }, 0.21),
  })

  gsap.registerEffect({
    name: 'blinkOut',
    extendTimeline: true,
    defaults: { hasClearProps: false },
    effect: (targets: gsap.TweenTarget, config: { hasClearProps?: boolean }) =>
      gsap
        .timeline()
        .set(targets, { opacity: 0 }, 0)
        .set(targets, { opacity: 1 }, 0.09)
        .set(targets, { opacity: 0, clearProps: config.hasClearProps ? 'opacity' : '' }, 0.15),
  })

  if (typeof window !== 'undefined') {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)

    const RELOAD_SCROLL_KEY = 'tbl:reload-scroll'
    const reloadScrollY = useState<number | null>('reload:scroll-y', () => null)

    try {
      const navEntry = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined
      const rawSaved = sessionStorage.getItem(RELOAD_SCROLL_KEY)
      sessionStorage.removeItem(RELOAD_SCROLL_KEY)

      if (navEntry?.type === 'reload' && !window.location.hash && rawSaved) {
        const parsed = JSON.parse(rawSaved) as { path?: string; y?: number }
        const currentPath = window.location.pathname + window.location.search
        if (
          parsed.path === currentPath &&
          typeof parsed.y === 'number' &&
          Number.isFinite(parsed.y) &&
          parsed.y > 10
        ) {
          reloadScrollY.value = parsed.y
        }
      }
    } catch {
      // Ignore storage/performance access errors
    }

    let lastKnownScrollY = 0
    const updateScrollRecord = () => {
      if (
        !document.documentElement.classList.contains('is-preloading') &&
        !document.documentElement.classList.contains('is-intro-active')
      ) {
        lastKnownScrollY = Math.round(window.scrollY)
      }
    }
    window.addEventListener('scroll', updateScrollRecord, { passive: true })

    const saveReloadScroll = () => {
      updateScrollRecord()
      try {
        sessionStorage.setItem(
          RELOAD_SCROLL_KEY,
          JSON.stringify({
            path: window.location.pathname + window.location.search,
            y: lastKnownScrollY,
          }),
        )
      } catch {
        // Ignore storage quota/access errors
      }
    }

    window.addEventListener('beforeunload', saveReloadScroll)
    window.addEventListener('pagehide', saveReloadScroll)

    nuxtApp.hook('page:start', () => {
      reloadScrollY.value = null
    })

    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh()
    })
  }

  let lenis: Lenis | null = null

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const isPointerDevice =
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches

  if (!prefersReduced && isPointerDevice) {
    lenis = new Lenis({
      smoothWheel: true,
      syncTouch: false,
      lerp: 0.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })

    lenis.on('scroll', ScrollTrigger.update)

    gsap.ticker.add((time: number) => {
      lenis?.raf(time * 1000)
    })

    gsap.ticker.lagSmoothing(0)
  }

  if (typeof window !== 'undefined') {
    const refreshAfterNavigation = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          lenis?.resize()
          ScrollTrigger.refresh(true)
        })
      })
    }

    /*
     * Re-measure ScrollTriggers once, when the rotated-sheet transition has
     * landed. Measuring at page:finish too would run mid-slide (the incoming
     * page is still fixed and moving, so the numbers are wrong anyway) and
     * force a full layout during the animation. A fallback covers navigations
     * that finish without a transition.
     */
    let fallbackTimer = 0
    nuxtApp.hook('page:finish', () => {
      if (!window.location.hash) {
        if (lenis) {
          lenis.scrollTo(0, { immediate: true })
        } else {
          window.scrollTo(0, 0)
        }
      }
      window.clearTimeout(fallbackTimer)
      fallbackTimer = window.setTimeout(refreshAfterNavigation, 1500)
    })

    nuxtApp.hook('page:transition:finish', () => {
      window.clearTimeout(fallbackTimer)
      refreshAfterNavigation()
    })
  }

  return {
    provide: {
      gsap,
      ScrollTrigger,
      lenis,
    },
  }
})
