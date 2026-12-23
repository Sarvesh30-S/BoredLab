<script setup lang="ts">
import type gsapType from 'gsap'
import { registerVideo, unregisterVideo } from '~/utils/video-manager'
import { heroLogoRect, LOGO_BOX_SPAN, LOGO_COLORS, LOGO_FLIP, LOGO_GLYPHS, LOGO_VIEWBOX, type LogoPart } from '~/data/brand-logo'

const ParticleWordmark = defineAsyncComponent(() => import('~/components/ui/ParticleWordmark.vue'))

const nuxtApp = useNuxtApp()
const route = useRoute()
const { setTheme } = useHeaderTheme()
const { stop: stopLenis, start: startLenis } = useLenis()
const { reducedMotion } = useReducedMotion()
const heroBuffered = useState<boolean>('boredlab-hero-buffered', () => false)
const introDoneState = useState<boolean>('boredlab-intro-done', () => false)
const initialHomeHandled = useState<boolean>('boredlab-initial-home-handled', () => false)
const skipIntroOnNav = import.meta.client && initialHomeHandled.value

const sectionRef = ref<HTMLElement | null>(null)
const stickyRef = ref<HTMLElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)
const titleRef = ref<HTMLElement | null>(null)

interface IntroGlyph {
  part: LogoPart
  d: string
  /** translate() of the path in logo space */
  t: string
  /** horizontal extent on screen, for the liquid wave */
  x: number
  w: number
  strokeRef?: SVGPathElement | null
  glowRef?: SVGPathElement | null
  waveRef?: SVGPathElement | null
}

const introGlyphs = ref<IntroGlyph[]>([])
const introViewBox = ref('0 0 1440 900')
const introLogoTransform = ref('')
const introStrokeWidth = ref(1)
const introBandTop = ref(300)
const introBandHeight = ref(300)
const isIntroReady = ref(false)

const isIntroDone = ref(skipIntroOnNav)
const isVideoRevealed = ref(skipIntroOnNav)
const isHeroLiquidReady = ref(false)
const isHeroActive = ref(true)
const isVideoPaused = ref(false)
// Scroll progress is pushed straight into the logo dock (not reactive),
// so scrolling does not re-render this component every frame.
let evaporateProgress = 0
const isDocking = ref(false)
let cachedHeaderMark: HTMLElement | null = null

/** Scroll progress at which the hero logo has docked into the header. */
const LOGO_HANDOFF_AT = 0.57
// True while the logo is on the hero stage: the header hides its own copy until the hand-off.
const logoInHero = useState<boolean>('brand-logo-in-hero', () => false)
// True while the hero hides the whole page, so the dot grid behind it can rest.
const heroCoversPage = useState<boolean>('hero-covers-page', () => false)

const updateLogoDock = (p: number, scrollProgress: number) => {
  const docking = p > 0.005
  if (isDocking.value !== docking) isDocking.value = docking
  if (heroCoversPage.value === docking) heroCoversPage.value = !docking

  const titleEl = titleRef.value
  const stickyEl = stickyRef.value
  if (!titleEl || !stickyEl) return

  if (p <= 0.005) {
    titleEl.style.transform = 'translate(-50%, -50%)'
    titleEl.style.opacity = ''
    return
  }

  if (p >= LOGO_HANDOFF_AT) {
    titleEl.style.opacity = '0'
    return
  }

  if (!cachedHeaderMark || !cachedHeaderMark.isConnected) {
    cachedHeaderMark = document.querySelector<HTMLElement>('.header-logo__mark')
  }
  const targetRect = cachedHeaderMark?.getBoundingClientRect()
  const stageRect = stickyEl.getBoundingClientRect()
  const baseW = titleEl.offsetWidth
  if (!targetRect || targetRect.width < 1 || baseW < 1) return

  const t = Math.min(1, Math.max(0, p / LOGO_HANDOFF_AT))
  const eased = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2

  const stageCx = stageRect.left + stageRect.width / 2
  const stageCy = stageRect.top + stageRect.height / 2
  const targetCx = targetRect.left + targetRect.width / 2
  const targetCy = targetRect.top + targetRect.height / 2

  const vx = targetCx - stageCx
  const vy = targetCy - stageCy
  const stickyScale = 1 - 0.04 * scrollProgress
  const rotDeg = 4 * scrollProgress
  const rad = (rotDeg * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)

  const localDx = ((vx * cos - vy * sin) / stickyScale) * eased
  const localDy = ((vx * sin + vy * cos) / stickyScale) * eased
  const endScale = targetRect.width / baseW / stickyScale
  const s = 1 + (endScale - 1) * eased
  const r = rotDeg * eased

  titleEl.style.transform = `translate3d(calc(-50% + ${localDx.toFixed(2)}px), calc(-50% + ${localDy.toFixed(2)}px), 0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`
  titleEl.style.opacity = t > 0.84 ? ((1 - t) / 0.16).toFixed(3) : '1'
}

const setEvaporate = (p: number, scrollProgress = p * 0.92) => {
  evaporateProgress = p
  updateLogoDock(p, scrollProgress)
  const inHero = p < LOGO_HANDOFF_AT
  if (logoInHero.value !== inHero) logoInHero.value = inHero
}

const heroPosterSrc = '/media/video/vid-home-hero-poster.webp'
const isMobileViewport = ref(false)
const heroVideoPreload = ref<'none' | 'metadata' | 'auto'>('none')

const HERO_SRC = {
  full: '/media/video/vid-home-hero.mp4',
  medium: '/media/video/vid-home-hero-mobile.mp4',
  low: '/media/video/vid-home-hero-480.mp4',
}
const { videoTier } = usePerfTier()
const failedVideoSrcs = useFailedVideoSources()
const heroTierReady = ref(false)
const heroCandidates = computed(() =>
  videoCandidates(videoTier.value, isMobileViewport.value, HERO_SRC.full, HERO_SRC.medium, {
    medium: HERO_SRC.medium,
    low: HERO_SRC.low,
  }),
)
const heroVideoSrc = computed(() => {
  if (!heroTierReady.value) return HERO_SRC.full
  const list = heroCandidates.value
  return list.find((s) => !failedVideoSrcs.value.includes(s)) ?? HERO_SRC.full
})
const onHeroError = () => {
  const src = heroVideoSrc.value
  const list = heroCandidates.value
  if (list.indexOf(src) < list.length - 1 && !failedVideoSrcs.value.includes(src)) {
    failedVideoSrcs.value = [...failedVideoSrcs.value, src]
  }
}

const onCanPlayThrough = () => {
  heroBuffered.value = true
}

const onHeroCanPlay = () => {
  const el = videoRef.value
  if (el && el.paused && !isVideoPaused.value && (isVideoRevealed.value || videoWarm)) {
    el.play().catch(() => {})
  }
}

const playVideo = (fromStart = false) => {
  const el = videoRef.value
  if (!el) return
  if (el.preload !== 'auto') el.preload = 'auto'
  if (fromStart) {
    try {
      el.currentTime = 0
    } catch {}
  }
  el.play().catch(() => {})
  isVideoPaused.value = false
}

let videoWarm = false
const warmHeroVideo = () => {
  heroVideoPreload.value = 'auto'
  const el = videoRef.value
  if (!el || videoWarm) return
  if (el.preload !== 'auto') el.preload = 'auto'
  videoWarm = true
  el.play().catch(() => {
    videoWarm = false
  })
}

let introTl: gsap.core.Timeline | null = null
let finished = false
let scrollLocked = false
let removeListeners: (() => void) | null = null

const lockScroll = () => {
  scrollLocked = true
  document.documentElement.classList.add('is-intro-active')
  document.documentElement.style.overflow = 'hidden'
  stopLenis()
  window.scrollTo(0, 0)
}

const unlockScroll = () => {
  document.documentElement.classList.remove('is-intro-active')
  if (!scrollLocked) return
  scrollLocked = false
  document.documentElement.style.overflow = ''
  startLenis()
}

const finishIntro = () => {
  if (finished) return
  finished = true
  isIntroDone.value = true
  isVideoRevealed.value = true
  heroBuffered.value = true
  initialHomeHandled.value = true
  playVideo(!videoWarm)
  unlockScroll()
  introDoneState.value = true
  removeListeners?.()
  removeListeners = null
}

const skipIntro = () => {
  if (finished) return
  introTl?.kill()
  introTl = null
  finishIntro()
}

onMounted(async () => {
  if (!import.meta.client) return
  setTheme('light')
  logoInHero.value = evaporateProgress < LOGO_HANDOFF_AT
  heroCoversPage.value = evaporateProgress <= 0.005
  isMobileViewport.value = window.innerWidth < 1024
  heroTierReady.value = true
  if (videoRef.value) registerVideo(videoRef.value, 'ambient')

  const gsap = nuxtApp.$gsap as typeof gsapType | undefined
  const overlay = overlayRef.value
  // A link straight to Contact opens on the footer, so the hero intro is skipped.
  if (skipIntroOnNav || route.hash === '#contact' || reducedMotion.value || !gsap || !overlay) {
    finishIntro()
    return
  }

  initialHomeHandled.value = true
  introDoneState.value = false
  lockScroll()

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') skipIntro()
  }
  const onWheel = (e: WheelEvent) => e.preventDefault()
  const onTouchMove = (e: TouchEvent) => e.preventDefault()
  window.addEventListener('keydown', onKey)
  window.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('touchmove', onTouchMove, { passive: false })
  removeListeners = () => {
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchmove', onTouchMove)
  }

  const rect = overlay.getBoundingClientRect()
  const w = Math.max(1, Math.round(rect.width))
  const h = Math.max(1, Math.round(rect.height))
  const lr = heroLogoRect(w, h)
  const fontSize = lr.height

  introViewBox.value = `0 0 ${w} ${h}`
  introLogoTransform.value =
    `translate(${lr.x - LOGO_VIEWBOX.x * lr.scale} ${lr.y - LOGO_VIEWBOX.y * lr.scale}) scale(${lr.scale}) ${LOGO_FLIP}`
  // Stroke widths are set in logo units so they render at a fixed screen size.
  introStrokeWidth.value = 1 / lr.scale
  introBandTop.value = Math.floor(lr.y - fontSize * 0.12)
  introBandHeight.value = Math.ceil(fontSize * 1.24)

  introGlyphs.value = LOGO_GLYPHS.map((g) => ({
    part: g.part,
    d: g.d,
    t: `translate(${g.tx} ${g.ty})`,
    x: lr.x + (g.x0 - LOGO_VIEWBOX.x) * lr.scale,
    w: Math.max(4, (g.x1 - g.x0) * lr.scale),
  }))
  isIntroReady.value = true
  await nextTick()

  const tl = gsap.timeline({
    onComplete: finishIntro,
  })
  introTl = tl

  // Dash lengths are in each path's own units (the logo's), measured per outline,
  // so a stroke stays hidden until its turn and then draws as one continuous line.
  const toLocal = 1 / lr.scale
  const tipLen = Math.max(20, Math.round(fontSize * 0.36)) * toLocal
  // 12 shapes over the same span as the old 8-letter wordmark (0.11s apart).
  const stagger = (0.11 * 7) / Math.max(1, introGlyphs.value.length - 1)
  const waveTop = introBandTop.value - fontSize * 0.08
  const waveBottom = introBandTop.value + introBandHeight.value + fontSize * 0.08

  // 0.0 -> 0.12s: Pure black beat (no logo, nothing)
  // 0.12s+: Slower sequential outer-only SVG outline draw + white pen-tip glow + bottom-up liquid fill
  introGlyphs.value.forEach((g, idx) => {
    const startAt = 0.12 + idx * stagger

    const dashLen = (g.strokeRef ?? g.glowRef)?.getTotalLength() ?? 1

    if (g.strokeRef) {
      gsap.set(g.strokeRef, { strokeDasharray: `${dashLen} ${dashLen}`, strokeDashoffset: dashLen, opacity: 0 })
      tl.set(g.strokeRef, { opacity: 1 }, startAt)
      tl.to(
        g.strokeRef,
        {
          strokeDashoffset: 0,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        startAt,
      )
      tl.to(
        g.strokeRef,
        {
          opacity: 0,
          duration: 0.35,
          ease: 'power1.out',
        },
        Math.min(2.1, startAt + 0.68),
      )
    }

    if (g.glowRef) {
      gsap.set(g.glowRef, {
        strokeDasharray: `${tipLen} ${dashLen * 2}`,
        strokeDashoffset: tipLen,
        opacity: 0,
      })
      tl.set(g.glowRef, { opacity: 1 }, startAt)
      tl.to(
        g.glowRef,
        {
          strokeDashoffset: -dashLen,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        startAt,
      )
      tl.to(
        g.glowRef,
        {
          opacity: 0,
          duration: 0.22,
          ease: 'power1.out',
        },
        startAt + 0.6,
      )
    }

    if (g.waveRef) {
      gsap.set(g.waveRef, { y: waveBottom })
      tl.to(
        g.waveRef,
        {
          y: waveTop,
          duration: 0.82,
          ease: 'power2.out',
        },
        startAt + 0.48,
      )
    }
  })

  tl.call(warmHeroVideo, undefined, 0.5)

  tl.call(
    () => {
      document.documentElement.classList.remove('is-intro-active')
      isVideoRevealed.value = true
      playVideo(!videoWarm)
    },
    undefined,
    2.35,
  )

  tl.to(
    overlay,
    {
      opacity: 0,
      duration: 0.55,
      ease: 'expo.out',
    },
    2.4,
  )
})

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    if (!sectionRef.value || !stickyRef.value) return

    gsap
      .timeline({
        scrollTrigger: {
          trigger: sectionRef.value,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            setEvaporate(Math.min(1, Math.max(0, self.progress / 0.92)), self.progress)
          },
          onLeave: () => {
            setEvaporate(1, 1)
            isHeroActive.value = false
            videoRef.value?.pause()
          },
          onEnterBack: () => {
            isHeroActive.value = true
            if (!isVideoPaused.value) videoRef.value?.play().catch(() => {})
          },
        },
      })
      .to(
        stickyRef.value,
        {
          yPercent: -14,
          xPercent: -4,
          rotate: -4,
          scale: 0.96,
          transformOrigin: 'center center',
          force3D: true,
          ease: 'none',
        },
        0,
      )

    ScrollTrigger.create({
      trigger: sectionRef.value,
      start: 'top top',
      end: 'bottom bottom+=48',
      onEnter: () => setTheme('light'),
      onEnterBack: () => setTheme('light'),
      onLeave: () => setTheme('dark'),
    })
  },
  { scope: sectionRef },
)

onBeforeUnmount(() => {
  if (videoRef.value) unregisterVideo(videoRef.value)
})

onUnmounted(() => {
  logoInHero.value = false
  heroCoversPage.value = false
  introTl?.kill()
  introTl = null
  unlockScroll()
  removeListeners?.()
  removeListeners = null
})
</script>

<template>
  <section
    ref="sectionRef"
    class="hero-intro"
    :class="{ 'hero-intro--inactive': !isHeroActive }"
  >
    <div ref="stickyRef" class="hero-intro__sticky">
      <!-- Live Hero Layer -->
      <div class="hero-stage" :class="{ 'hero-stage--live': isVideoRevealed }">
        <div class="hero-stage__media" :class="{ 'hero-stage__media--revealed': isVideoRevealed }">
          <img
            :src="heroPosterSrc"
            alt=""
            aria-hidden="true"
            class="hero-stage__poster"
            fetchpriority="high"
            decoding="async"
          />
          <video
            ref="videoRef"
            :src="heroVideoSrc"
            :poster="heroPosterSrc"
            class="hero-stage__video"
            :class="{ 'hero-stage__video--revealed': isVideoRevealed }"
            loop
            muted
            playsinline
            :preload="heroVideoPreload"
            @canplay="onHeroCanPlay"
            @canplaythrough="onCanPlayThrough"
            @error="onHeroError"
          />
        </div>

        <div class="hero-title-shade" aria-hidden="true" />
        <h1
          ref="titleRef"
          class="hero-title hero-title--main"
          :class="{ 'hero-title--liquid': isHeroLiquidReady && !isDocking, 'hero-title--visible': isVideoRevealed }"
        >
          <span class="visually-hidden">The Bored Lab</span>
          <BrandLogo class="hero-title__logo" aria-hidden="true" />
        </h1>
        <ParticleWordmark
          v-if="isVideoRevealed"
          :color="LOGO_COLORS.paper"
          :accent-color="LOGO_COLORS.boxFrom"
          :accent-end-color="LOGO_COLORS.boxTo"
          :logo-ink="LOGO_COLORS.ink"
          :class="{ 'hero-particle--docking': isDocking }"
          @ready="isHeroLiquidReady = true"
          @lost="isHeroLiquidReady = false"
        />

        <div class="upper-hud" :class="{ 'upper-hud--visible': isVideoRevealed }">
          <div class="upper-hud__top">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </div>
          <div class="upper-hud__crosshairs" aria-hidden="true">
            <span class="crosshair">+</span>
            <span class="crosshair">+</span>
          </div>
          <div class="upper-hud__bottom">
            <span class="upper-hud__scroll p7 ttu">SCROLL TO EXPLORE &darr;</span>
          </div>
        </div>
      </div>

      <!-- Pure Black Intro: Sequential Stroke Draw + #fec52d Pen-Tip Glow + Bottom-Up Liquid Fill -->
      <div v-if="!isIntroDone" ref="overlayRef" class="particle-intro">
        <svg
          class="particle-intro__svg"
          :viewBox="introViewBox"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="intro-logo-box" gradientUnits="userSpaceOnUse" :x1="LOGO_BOX_SPAN.x0" y1="0" :x2="LOGO_BOX_SPAN.x1" y2="0">
              <stop offset="0" :stop-color="LOGO_COLORS.boxFrom" />
              <stop offset="1" :stop-color="LOGO_COLORS.boxTo" />
            </linearGradient>

            <filter id="intro-pen-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur :stdDeviation="3 * introStrokeWidth" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <!-- Hides the inner half of each outline (outer-only stroke); Lab letters sit inside the box, so they are not masked. -->
            <mask id="intro-outer-mask" maskUnits="userSpaceOnUse">
              <rect x="-1000" y="-1000" width="6000" height="4000" fill="white" />
              <g :transform="introLogoTransform">
                <path
                  v-for="(g, i) in introGlyphs.filter((x) => x.part !== 'lab')"
                  :key="`mk-${i}`"
                  :transform="g.t"
                  :d="g.d"
                  fill="black"
                />
              </g>
            </mask>

            <clipPath
              v-for="(g, i) in introGlyphs"
              :id="`intro-liquid-clip-${i}`"
              :key="`clip-${i}`"
            >
              <path
                :ref="(el) => { if (g) g.waveRef = el as SVGPathElement | null }"
                :d="`M ${g.x - g.w * 0.25} 8 Q ${g.x + g.w * 0.12} 0 ${g.x + g.w * 0.5} 8 T ${g.x + g.w * 1.25} 8 L ${g.x + g.w * 1.25} ${introBandHeight + 48} L ${g.x - g.w * 0.25} ${introBandHeight + 48} Z`"
              />
            </clipPath>
          </defs>

          <template v-if="isIntroReady">
            <!-- Liquid fill, shape by shape: paper word, signal box, ink Lab letters -->
            <g
              v-for="(g, i) in introGlyphs"
              :key="`ig-fill-${i}`"
              :clip-path="`url(#intro-liquid-clip-${i})`"
            >
              <g :transform="introLogoTransform">
                <path :transform="g.t" :d="g.d" :class="`particle-intro__fill particle-intro__fill--${g.part}`" />
              </g>
            </g>

            <!-- Outline draw + pen-tip glow -->
            <g v-for="masked in [true, false]" :key="`strokes-${masked}`" :mask="masked ? 'url(#intro-outer-mask)' : undefined">
              <g :transform="introLogoTransform">
                <template v-for="(g, i) in introGlyphs" :key="`ig-stroke-${i}`">
                  <template v-if="(g.part !== 'lab') === masked">
                    <path
                      :ref="(el) => { if (g) g.strokeRef = el as SVGPathElement | null }"
                      :transform="g.t"
                      :d="g.d"
                      class="particle-intro__outline"
                      :class="`particle-intro__outline--${g.part}`"
                      :style="{ strokeWidth: `${introStrokeWidth * 3.4}px` }"
                    />
                    <path
                      :ref="(el) => { if (g) g.glowRef = el as SVGPathElement | null }"
                      :transform="g.t"
                      :d="g.d"
                      class="particle-intro__glow"
                      :class="`particle-intro__glow--${g.part}`"
                      filter="url(#intro-pen-glow)"
                      :style="{ strokeWidth: `${introStrokeWidth * 5}px` }"
                    />
                  </template>
                </template>
              </g>
            </g>
          </template>
        </svg>
      </div>
    </div>
  </section>
</template>

<style scoped>
:global(html.is-intro-active .header) {
  opacity: 0 !important;
  pointer-events: none !important;
}

.hero-intro {
  background-color: #000000;
  height: 200vh;
  position: relative;
  z-index: 1;
}

.hero-intro--inactive {
  pointer-events: none;
}

.hero-intro__sticky {
  height: 100vh;
  overflow: hidden;
  position: sticky;
  top: 0;
  width: 100%;
}

/* ── Live Hero Stage ─────────────────────────────────────────────────────── */
.hero-stage {
  background-color: #000000;
  container-type: size;
  height: 100%;
  inset: 0;
  overflow: hidden;
  position: absolute;
  width: 100%;
}

.hero-stage__media {
  height: 100%;
  inset: 0;
  opacity: 0;
  position: absolute;
  transform: translate3d(-16%, 100%, 0) scale(0.94);
  transform-origin: left bottom;
  transition:
    transform 0.95s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  width: 100%;
  will-change: transform, opacity;
  z-index: 1;
}

.hero-stage__media--revealed {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1);
}

@media (prefers-reduced-motion: reduce) {
  .hero-stage__media {
    transform: none;
    transition: none;
  }
}

.hero-stage__poster,
.hero-stage__video {
  display: block;
  height: 100%;
  inset: 0;
  object-fit: cover;
  object-position: center;
  position: absolute;
  width: 100%;
}

.hero-stage__poster {
  z-index: 1;
}

.hero-stage__video {
  opacity: 0;
  transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 2;
}

.hero-stage__video--revealed {
  opacity: 1;
}

.hero-title-shade {
  background: radial-gradient(ellipse 68% 36% at 50% 50%, rgba(11, 11, 11, 0.38), rgba(11, 11, 11, 0) 75%);
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 3;
}

.hero-title {
  color: #ffffff;
  left: 50%;
  margin: 0;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  transition: opacity 0.45s ease;
  user-select: none;
  z-index: 4;
}

/* Same box as heroLogoRect(): at most 96% of the width and 30% of the height, like the old wordmark. */
.hero-title__logo {
  aspect-ratio: 225.6 / 42;
  height: min(calc(96cqw / 5.3714), 30cqh);
  width: auto;
}

.visually-hidden {
  clip: rect(0 0 0 0);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
}

.hero-title--visible {
  opacity: 1;
}

.hero-title--liquid {
  opacity: 0 !important;
  visibility: hidden;
}

.hero-particle--docking {
  opacity: 0;
  pointer-events: none;
}

/* ── Pure Black Particle-Fill Intro ──────────────────────────────────────── */
.particle-intro {
  background-color: #000000;
  inset: 0;
  position: absolute;
  z-index: 10;
}

.particle-intro__svg {
  display: block;
  height: 100%;
  inset: 0;
  pointer-events: none;
  position: absolute;
  width: 100%;
}

.particle-intro__outline {
  fill: none;
  stroke: #ffffff;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.particle-intro__outline--box {
  stroke: url("#intro-logo-box");
}

.particle-intro__outline--lab {
  stroke: #ffc42f;
}

.particle-intro__glow {
  fill: none;
  stroke: #ffffff;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.particle-intro__glow--box,
.particle-intro__glow--lab {
  stroke: #ffe58f;
}

.particle-intro__outline,
.particle-intro__glow {
  opacity: 0;
}

.particle-intro__fill {
  stroke: none;
}

.particle-intro__fill--word {
  fill: #ffffff;
}

.particle-intro__fill--box {
  fill: url("#intro-logo-box");
}

.particle-intro__fill--lab {
  fill: #000000;
}

/* ── Hero HUD ────────────────────────────────────────────────────────────── */
.upper-hud {
  color: #f4f1ea;
  display: flex;
  flex-direction: column;
  inset: 0;
  justify-content: space-between;
  opacity: 0;
  padding: 2.2rem 1.8rem;
  pointer-events: none;
  position: absolute;
  transition: opacity 0.7s ease 0.15s;
  z-index: 6;
}

.upper-hud--visible {
  opacity: 1;
}

@media (min-width: 1024px) {
  .upper-hud {
    padding: 2.4vw 2.4vw;
  }
}

.upper-hud__top,
.upper-hud__crosshairs {
  display: flex;
  justify-content: space-between;
}

.upper-hud__bottom {
  display: flex;
  justify-content: center;
}

.upper-hud__scroll {
  letter-spacing: 0.18em;
  opacity: 0.72;
}

.crosshair {
  font-family: var(--font-sans);
  font-size: 1.4rem;
  font-weight: 300;
  opacity: 0.45;
}
</style>
