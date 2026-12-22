<script setup lang="ts">
useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: '/media/video/vid-home-hero-poster.webp',
      fetchpriority: 'high',
    },
  ],
})

const route = useRoute()
const nuxtApp = useNuxtApp()
const { scrollTo, getInstance } = useLenis()
const { setTheme } = useHeaderTheme()
const bookIntroPlayed = useState<boolean>('boredlab-book-intro-played', () => false)
const isPageTransitioning = useState<boolean>('boredlab-page-transitioning', () => false)
const logoInHero = useState<boolean>('brand-logo-in-hero', () => false)
const mainRef = ref<HTMLElement | null>(null)

/*
 * Contact is this page's footer. Coming from another page, the incoming sheet
 * (a fixed, one-screen scroller while it slides, see transitions.css) is held
 * at its end so it arrives showing the footer, and the window takes over at
 * that same spot the moment the transition lands.
 */
let raf = 0
let stopFollowing: (() => void) | null = null

const jumpToFooter = () => {
  const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  // The window first (applies in this very frame), then the smooth scroller's own state.
  window.scrollTo({ top: end, behavior: 'instant' })
  getInstance()?.resize()
  scrollTo(end, { immediate: true, force: true })
}

/** Stay at the end while late content changes the height, until the visitor scrolls. */
const followFooter = () => {
  stopFollowing?.()
  jumpToFooter()
  const main = mainRef.value
  if (!main) return
  const observer = new ResizeObserver(jumpToFooter)
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  const timer = window.setTimeout(() => stopFollowing?.(), 1500)
  const stop = () => {
    window.clearTimeout(timer)
    observer.disconnect()
    inputs.forEach((type) => window.removeEventListener(type, stop))
    stopFollowing = null
  }
  stopFollowing = stop
  inputs.forEach((type) => window.addEventListener(type, stop, { passive: true, once: true }))
  observer.observe(main)
}

const cancelFooterScroll = () => {
  cancelAnimationFrame(raf)
  raf = 0
  stopFollowing?.()
}

const goToFooterIfNeeded = () => {
  if (!import.meta.client || route.path !== '/' || route.hash !== '#contact') return
  bookIntroPlayed.value = true
  cancelFooterScroll()

  if (!isPageTransitioning.value) {
    nextTick(followFooter)
    return
  }

  // The hero is never on screen here: keep the header in its footer look.
  logoInHero.value = false
  setTheme('dark')

  let sliding = false
  const hold = () => {
    const main = mainRef.value
    if (!main) return
    const active = main.classList.contains('page-enter-active')
    if (sliding && !active) {
      // Landed: take over before this frame is painted.
      followFooter()
      return
    }
    sliding = active
    if (!active && !isPageTransitioning.value) return
    main.scrollTop = main.scrollHeight
    raf = requestAnimationFrame(hold)
  }
  hold()
}

let landed = false
const removeLandHook = nuxtApp.hook('page:transition:finish', () => {
  if (landed) return
  landed = true
  if (route.path === '/' && route.hash === '#contact') followFooter()
})

onMounted(goToFooterIfNeeded)
onBeforeUnmount(() => {
  removeLandHook()
  cancelFooterScroll()
})
watch(() => route.hash, goToFooterIfNeeded)
</script>

<template>
  <main ref="mainRef" class="route-index">
    <HeroIntroSequence />
    <HomeIntro />
    <LazyHomeFeaturedWork :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazyHomeAbout :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazyHomeClients :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazyReelPlayer :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazySiteFooter :hydrate-on-visible="{ rootMargin: '400px' }" />
  </main>
</template>
