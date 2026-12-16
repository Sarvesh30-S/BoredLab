<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src: string
    srcMobile?: string | null
    poster?: string | null
    alt?: string
    isFit?: boolean
    fit?: 'cover' | 'contain'
    focalPoint?: string
    autoplay?: boolean
    autoplayInView?: boolean
    loop?: boolean
    muted?: boolean
    controls?: boolean
  }>(),
  {
    srcMobile: null,
    poster: null,
    alt: '',
    isFit: true,
    fit: 'cover',
    focalPoint: '50% 50%',
    autoplay: false,
    autoplayInView: true,
    loop: true,
    muted: true,
    controls: false,
  },
)

const route = useRoute()
const heroBuffered = useState<boolean>('boredlab-hero-buffered', () => false)
const canPreload = computed(() => route.path !== '/' || heroBuffered.value)

const isLoaded = ref(false)
const isNearViewport = ref(false)
const canShowPoster = ref(false)
const videoRef = ref<HTMLVideoElement | null>(null)
const { reducedMotion } = useReducedMotion()
const isMobile = ref(false)

/**
 * Data-saver / slow-network mode. The work films are full-quality masters
 * (tens to hundreds of MB), so on a phone with Save-Data on or a 2G/3G
 * connection the ambient, muted loops stay on their poster frame. Films the
 * visitor explicitly opens (rendered with controls) still play.
 */
const isLite = ref(false)

const canAmbientPlay = () => !reducedMotion.value && (!isLite.value || props.controls)

const resolvedSrc = computed(() => {
  if (isMobile.value && props.srcMobile) return props.srcMobile
  return props.src
})

const onReady = () => {
  isLoaded.value = true
  const el = videoRef.value
  if (el && el.paused && (props.autoplay || (props.autoplayInView && isNearViewport.value)) && canAmbientPlay()) {
    el.play().catch(() => {})
  }
}

let observer: IntersectionObserver | null = null
let preloadObserver: IntersectionObserver | null = null

/* Navigation started: this video belongs to the page that is about to slide
   away, so stop decoding it and leave the frames to the incoming page. Videos
   on the new page mount after this hook and are unaffected. */
const stopOnLeave = useNuxtApp().hook('page:start', () => {
  observer?.disconnect()
  observer = null
  videoRef.value?.pause()
})

const updateViewport = () => {
  if (import.meta.client) {
    isMobile.value = window.innerWidth < 1024
  }
}

onMounted(() => {
  updateViewport()
  window.addEventListener('resize', updateViewport, { passive: true })

  if (props.autoplay || canPreload.value) {
    canShowPoster.value = true
  }

  const conn = (navigator as Navigator & { connection?: { saveData?: boolean, effectiveType?: string } }).connection
  isLite.value = !!conn && (!!conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType ?? ''))

  const el = videoRef.value
  if (!el) return

  if (el.readyState >= 2) {
    isLoaded.value = true
  }

  if (props.autoplay && canAmbientPlay()) {
    el.play().catch(() => {})
  }

  if (canAmbientPlay()) {
    const preloadObserverRootMargin = '500px 0px'
    preloadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            isNearViewport.value = true
            canShowPoster.value = true
            preloadObserver?.disconnect()
            preloadObserver = null
          }
        }
      },
      { rootMargin: preloadObserverRootMargin },
    )
    preloadObserver.observe(el)
  }

  if (props.autoplayInView && canAmbientPlay()) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!videoRef.value) continue
          if (entry.isIntersecting) {
            isNearViewport.value = true
            canShowPoster.value = true
            videoRef.value.play().catch(() => {})
          } else {
            videoRef.value.pause()
          }
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(el)
  }
})

watch(
  () => props.autoplay,
  (playing) => {
    const el = videoRef.value
    if (!el || !canAmbientPlay()) return
    if (playing) {
      el.play().catch(() => {})
    } else {
      el.pause()
    }
  },
)

watch(
  () => props.autoplayInView,
  (allowed) => {
    const el = videoRef.value
    if (!el || !canAmbientPlay()) return
    if (!allowed) {
      el.pause()
    } else if (isNearViewport.value) {
      el.play().catch(() => {})
    }
  },
)

onUnmounted(() => {
  stopOnLeave()
  window.removeEventListener('resize', updateViewport)
  observer?.disconnect()
  observer = null
  preloadObserver?.disconnect()
  preloadObserver = null
})
</script>

<template>
  <div
    class="base-video"
    :class="{
      'base-video--fit': isFit,
      'base-video--loaded': isLoaded,
    }"
  >
    <img
      v-if="poster && !isLoaded && canShowPoster"
      :src="poster"
      alt=""
      aria-hidden="true"
      class="base-video__poster"
      loading="lazy"
      decoding="async"
      :style="{
        objectFit: fit,
        objectPosition: focalPoint,
      }"
    />
    <video
      ref="videoRef"
      :src="resolvedSrc"
      :aria-label="alt || undefined"
      :autoplay="autoplay && !reducedMotion"
      :loop="loop"
      :muted="muted"
      :controls="controls"
      playsinline
      disablepictureinpicture
      controlslist="nodownload noplaybackrate"
      :preload="autoplay || (isNearViewport && canPreload) ? 'auto' : 'none'"
      :style="{
        objectFit: fit,
        objectPosition: focalPoint,
      }"
      @loadeddata="onReady"
      @canplay="onReady"
    />
  </div>
</template>

<style scoped>
.base-video {
  display: flex;
  position: relative;
}

.base-video--fit {
  height: 100%;
  width: 100%;
}

.base-video__poster,
.base-video video {
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  transform: translateZ(0);
  width: 100%;
}

.base-video__poster {
  pointer-events: none;
  z-index: 1;
}

.base-video video {
  opacity: 0;
  transition: opacity 0.6s var(--ease-quart-out);
  z-index: 2;
}

.base-video--loaded video {
  opacity: 1;
}
</style>
