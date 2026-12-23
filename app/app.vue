<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')

const { isDone } = usePreloader()
const { scrollTo, getInstance } = useLenis()
const { reducedMotion } = useReducedMotion()
const nuxtApp = useNuxtApp()
const reloadScrollY = useState<number | null>('reload:scroll-y', () => null)
const heroBuffered = useState<boolean>('boredlab-hero-buffered', () => false)
const introDoneState = useState<boolean>('boredlab-intro-done', () => false)
const initialHomeHandled = useState<boolean>('boredlab-initial-home-handled', () => false)
const showDotGrid = ref(false)
const heroCoversPage = useState<boolean>('hero-covers-page', () => false)
let dotGridTimer = 0

if (import.meta.client) {
  const router = useRouter()
  router.afterEach((_to, from) => {
    if (from.matched.length) {
      initialHomeHandled.value = true
    }
  })
}

const scheduleDotGrid = () => {
  if (!import.meta.client || showDotGrid.value) return
  if (!isDone.value) return
  if (isHome.value && !heroBuffered.value) return
  window.clearTimeout(dotGridTimer)
  dotGridTimer = window.setTimeout(() => {
    const win = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(() => {
        showDotGrid.value = true
      }, { timeout: 2500 })
    } else {
      showDotGrid.value = true
    }
  }, 1200)
}

watch([isDone, heroBuffered, isHome], scheduleDotGrid, { immediate: true })

onUnmounted(() => {
  window.clearTimeout(dotGridTimer)
})

watch(
  [isDone, introDoneState, isHome],
  async ([done, introDone, home]) => {
    if (!done || !import.meta.client) return
    if (home && !introDone) return
    document.documentElement.classList.remove('is-preloading')

    const targetY = reloadScrollY.value
    reloadScrollY.value = null

    await nextTick()
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        getInstance()?.resize()
        ;(nuxtApp.$ScrollTrigger as { refresh?: (safe?: boolean) => void } | undefined)?.refresh?.(true)
        if (targetY !== null) {
          scrollTo(targetY, {
            duration: reducedMotion.value ? 0 : 1.25,
            immediate: reducedMotion.value,
            force: true,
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
    <div class="paper-backdrop" aria-hidden="true" />
    <div v-if="showDotGrid" class="dot-grid-backdrop" aria-hidden="true">
      <LazyDotGrid
        base-color="#d2d4db"
        active-color="#fec52d"
        shape="circle"
        :dot-size="4"
        :gap="22"
        :proximity="140"
        :strength="0.9"
        :bounce="0.6"
        :tension="0.35"
        :return-duration="0.8"
        :shock-radius="280"
        :shock-strength="4"
        :swell="0.8"
        :stretch="0.5"
        :glow="0.45"
        :fade="0.15"
        :opacity="0.45"
        :intro="true"
        :paused="heroCoversPage"
      />
    </div>
    <SiteHeader />
    <Preloader :is-home="isHome" />
    <Scrollbar />
    <Cursor />
    <NuxtPage />
  </div>
</template>

<style scoped>
.paper-backdrop {
  background-color: var(--c-paper);
  inset: 0;
  pointer-events: none;
  position: fixed;
  z-index: -1;
}

.dot-grid-backdrop {
  inset: 0;
  pointer-events: none;
  position: fixed;
  z-index: 0;
}
</style>
