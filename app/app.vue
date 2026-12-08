<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')

const { isDone } = usePreloader()
const { scrollTo, getInstance } = useLenis()
const { reducedMotion } = useReducedMotion()
const nuxtApp = useNuxtApp()
const reloadScrollY = useState<number | null>('reload:scroll-y', () => null)

watch(
  isDone,
  async (done) => {
    if (!done || !import.meta.client) return
    document.documentElement.classList.remove('is-preloading')
    window.scrollTo(0, 0)

    const targetY = reloadScrollY.value
    reloadScrollY.value = null

    await nextTick()
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        getInstance()?.resize()
        ;(nuxtApp.$ScrollTrigger as { refresh?: (safe?: boolean) => void } | undefined)?.refresh?.(true)
        if (targetY !== null) {
          scrollTo(targetY, {
            duration: reducedMotion.value ? 0 : 1.0,
            immediate: reducedMotion.value,
          })
        }
      })
    })
  },
  { immediate: true },
)
</script>

<template>
  <div>
    <SiteHeader />
    <Preloader :is-home="isHome" />
    <Scrollbar />
    <Cursor />
    <NuxtPage />
  </div>
</template>
