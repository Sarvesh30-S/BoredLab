<script setup lang="ts">
import { minTier } from '~/utils/perf-tier'
import { registerVideo, setVideoKind, unregisterVideo } from '~/utils/video-manager'

const props = withDefaults(
  defineProps<{
    src: string
    srcMobile?: string | null
    renditions?: { high?: string | null, medium?: string | null, low?: string | null } | null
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
    preview?: boolean
  }>(),
  {
    srcMobile: null,
    renditions: null,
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
    preview: false,
  },
)

const route = useRoute()
const heroBuffered = useState<boolean>('boredlab-hero-buffered', () => false)
const canPreload = computed(() => route.path !== '/' || heroBuffered.value)

const isLoaded = ref(false)
const isNearViewport = ref(false)
// Must equal the server render during (lazy) hydration: heroBuffered is
// client-only state, so canPreload is applied in onMounted instead.
const canShowPoster = ref(props.autoplay || route.path !== '/')
const videoRef = ref<HTMLVideoElement | null>(null)
const { reducedMotion } = useReducedMotion()
const isMobile = ref(false)

/**
 * Device/network tier (utils/perf-tier.ts) picks the rendition: 1080p on
 * capable devices, 720p on constrained ones, 480p on slow networks or when
 * playback keeps dropping frames. Save-Data / 2G keeps ambient, muted loops on
 * their poster frame; films the visitor explicitly opens (controls) still play.
 */
const { videoTier, liteVideo } = usePerfTier()
const failedSrcs = useFailedVideoSources()
const isMounted = ref(false)
/** Previews drawn wider than the 720p copy (device pixels) need the 1080p one. */
const isLargePreview = ref(false)

const canAmbientPlay = () => !reducedMotion.value && (!liteVideo.value || props.controls)

// A film the visitor chose to watch (controls) never drops below 720p unless
// Save-Data / 2G asked for the lightest delivery. Small preview cards stop
// at 720p so they start quickly; full-width previews use the normal tier.
const effectiveTier = computed(() => {
  if (props.preview && !props.controls && !isLargePreview.value) return minTier(videoTier.value, 'medium')
  return props.controls && videoTier.value === 'low' && !liteVideo.value ? 'medium' : videoTier.value
})

const candidates = computed(() =>
  videoCandidates(effectiveTier.value, isMobile.value, props.src, props.srcMobile, props.renditions),
)

const resolvedSrc = computed(() => {
  // No source until mounted: the tier is only known on the client, and an SSR
  // src would start downloading the master before hydration (poster shows).
  if (!isMounted.value) return undefined
  const list = candidates.value
  return list.find((s) => !failedSrcs.value.includes(s)) ?? list[list.length - 1] ?? props.src
})

/* A missing rendition (404) falls back to the next better source. */
const onError = () => {
  const src = resolvedSrc.value
  const list = candidates.value
  if (src && list.indexOf(src) < list.length - 1 && !failedSrcs.value.includes(src)) {
    failedSrcs.value = [...failedSrcs.value, src]
  }
}

/* Keep the playhead when the tier swaps the source mid-loop. */
let resumeAt = 0
watch(
  resolvedSrc,
  (_next, prev) => {
    const el = videoRef.value
    resumeAt = prev && el && el.currentTime > 0 ? el.currentTime : 0
  },
  { flush: 'pre' },
)
const onMetadata = () => {
  const el = videoRef.value
  if (el && resumeAt > 0 && Number.isFinite(el.duration)) {
    el.currentTime = resumeAt % el.duration
  }
  resumeAt = 0
}

const preloadMargin = computed(() => {
  const home = route.path === '/'
  if (videoTier.value === 'low') return home ? '400px 0px' : '300px 0px'
  if (videoTier.value === 'medium') return home ? '800px 0px' : '500px 0px'
  return home ? '1200px 0px' : '700px 0px'
})

const preloadMode = computed(() => {
  if (!isMounted.value) return props.autoplay ? 'auto' : 'none' // = server render
  if (props.autoplay) return 'auto'
  if (props.preview && !props.autoplayInView) return isNearViewport.value ? 'metadata' : 'none'
  if (isNearViewport.value) return 'auto'
  return canPreload.value && route.path === '/' && videoTier.value !== 'low' ? 'metadata' : 'none'
})

const playEl = (el: HTMLVideoElement | null) => {
  if (!el || !canAmbientPlay()) return
  if (el.preload !== 'auto') el.preload = 'auto'
  el.play().catch(() => {})
}

const onReady = () => {
  isLoaded.value = true
  const el = videoRef.value
  if (el && el.paused && (props.autoplay || (props.autoplayInView && isNearViewport.value))) {
    playEl(el)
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

onMounted(async () => {
  updateViewport()
  window.addEventListener('resize', updateViewport, { passive: true })

  if (props.autoplay || canPreload.value) {
    canShowPoster.value = true
  }

  const box = videoRef.value
  if (box) isLargePreview.value = box.clientWidth * window.devicePixelRatio > 1300

  isMounted.value = true

  await nextTick()
  const el = videoRef.value
  if (!el) return

  registerVideo(el, props.controls && !props.muted ? 'user' : 'ambient')

  if (el.readyState >= 2) {
    isLoaded.value = true
  }

  if (props.autoplay) {
    playEl(el)
  }

  if (canAmbientPlay()) {
    preloadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            isNearViewport.value = true
            canShowPoster.value = true
            preloadObserver?.disconnect()
            preloadObserver = null
            if (props.autoplay || props.autoplayInView) {
              playEl(videoRef.value)
            }
          }
        }
      },
      { rootMargin: preloadMargin.value },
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
            playEl(videoRef.value)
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
  async (playing) => {
    await nextTick()
    const el = videoRef.value
    if (!el || !canAmbientPlay()) return
    if (playing) {
      playEl(el)
    } else {
      el.pause()
    }
  },
)

watch(
  () => props.autoplayInView,
  async (allowed) => {
    await nextTick()
    const el = videoRef.value
    if (!el || !canAmbientPlay()) return
    if (!allowed) {
      el.pause()
    } else if (isNearViewport.value) {
      playEl(el)
    }
  },
)

watch(canPreload, async (ready) => {
  if (!ready) return
  await nextTick()
  const el = videoRef.value
  if (!el) return
  if (props.autoplay || (props.autoplayInView && isNearViewport.value)) {
    playEl(el)
  }
})

watch(resolvedSrc, async () => {
  isLoaded.value = false
  await nextTick()
  const el = videoRef.value
  if (!el) return
  if (props.autoplay || (props.autoplayInView && isNearViewport.value)) {
    playEl(el)
  }
})

watch(
  () => props.controls && !props.muted,
  (user) => {
    if (videoRef.value) setVideoKind(videoRef.value, user ? 'user' : 'ambient')
  },
)

onBeforeUnmount(() => {
  if (videoRef.value) unregisterVideo(videoRef.value)
})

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
      :loading="autoplay || isNearViewport ? 'eager' : 'lazy'"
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
      :preload="preloadMode"
      :style="{
        objectFit: fit,
        objectPosition: focalPoint,
      }"
      @loadeddata="onReady"
      @canplay="onReady"
      @loadedmetadata="onMetadata"
      @error="onError"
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
  z-index: 2;
}

.base-video video {
  opacity: 0;
  transition: opacity 0.6s var(--ease-quart-out);
  z-index: 3;
}

.base-video--loaded video {
  opacity: 1;
}
</style>
