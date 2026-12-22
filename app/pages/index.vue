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
const { scrollTo } = useLenis()
const bookIntroPlayed = useState<boolean>('boredlab-book-intro-played', () => false)

let footerScrollRaf = 0
let footerScrollFallbackTimer = 0

const cancelFooterScroll = () => {
  if (footerScrollRaf) {
    cancelAnimationFrame(footerScrollRaf)
    footerScrollRaf = 0
  }
  if (footerScrollFallbackTimer) {
    window.clearTimeout(footerScrollFallbackTimer)
    footerScrollFallbackTimer = 0
  }
}

const scrollToFooterIfNeeded = () => {
  if (!import.meta.client || route.hash !== '#contact') return
  bookIntroPlayed.value = true
  cancelFooterScroll()

  const nuxtApp = useNuxtApp()
  const start = performance.now()
  const jumpNow = () => {
    ;(nuxtApp.$lenis as { resize?: () => void } | null)?.resize?.()
    const target = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    scrollTo(target, { immediate: true, force: true })
  }
  const tryScroll = () => {
    const entering = document.querySelector('.page-enter-active')
    const transitioning = useState<boolean>('boredlab-page-transitioning', () => false).value
    const footer = document.querySelector('.route-index footer')
    const elapsed = performance.now() - start
    if ((entering || transitioning || !footer) && elapsed < 1600) {
      footerScrollRaf = requestAnimationFrame(tryScroll)
      return
    }
    footerScrollRaf = 0
    requestAnimationFrame(() => {
      jumpNow()
      footerScrollFallbackTimer = window.setTimeout(jumpNow, 300)
    })
  }

  nextTick(() => {
    footerScrollRaf = requestAnimationFrame(tryScroll)
  })
}

onMounted(scrollToFooterIfNeeded)
onBeforeUnmount(cancelFooterScroll)
watch(() => route.hash, scrollToFooterIfNeeded)
</script>

<template>
  <main class="route-index">
    <HeroIntroSequence />
    <HomeIntro />
    <LazyHomeFeaturedWork :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazyHomeAbout :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazyHomeClients :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazyReelPlayer :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazySiteFooter :hydrate-on-visible="{ rootMargin: '400px' }" />
  </main>
</template>
