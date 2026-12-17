<script setup lang="ts">
import type gsapType from 'gsap'
import { registerVideo, unregisterVideo } from '~/utils/video-manager'

const ParticleWordmark = defineAsyncComponent(() => import('~/components/ui/ParticleWordmark.vue'))

const nuxtApp = useNuxtApp()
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
const measureSvgRef = ref<SVGTextElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)
const titleRef = ref<HTMLElement | null>(null)

interface IntroGlyph {
  char: string
  x: number
  y: number
  w: number
  strokeRef?: SVGTextElement | null
  glowRef?: SVGTextElement | null
  waveRef?: SVGPathElement | null
}

const introGlyphs = ref<IntroGlyph[]>([])
const introViewBox = ref('0 0 1440 900')
const introFontSize = ref(180)
const introScaleTransform = ref('')
const introBaselineY = ref(450)
const introBandTop = ref(300)
const introBandHeight = ref(300)
const isIntroReady = ref(false)

const isIntroDone = ref(skipIntroOnNav)
const isVideoRevealed = ref(skipIntroOnNav)
const isHeroLiquidReady = ref(false)
const isHeroActive = ref(true)
const isVideoPaused = ref(false)
const evaporateProgress = ref(0)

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
  isMobileViewport.value = window.innerWidth < 1024
  heroTierReady.value = true
  if (videoRef.value) registerVideo(videoRef.value, 'ambient')

  const gsap = nuxtApp.$gsap as typeof gsapType | undefined
  const overlay = overlayRef.value
  if (skipIntroOnNav || reducedMotion.value || !gsap || !overlay) {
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

  // Wait briefly for Inter Variable display font so SVG glyphs match ParticleWordmark 1:1
  await Promise.race([
    document.fonts?.load('900 180px "Inter Variable"').catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 450)),
  ])
  if (finished) return

  const rect = overlay.getBoundingClientRect()
  const w = Math.max(1, Math.round(rect.width))
  const h = Math.max(1, Math.round(rect.height))
  const cs = getComputedStyle(overlay)
  const family = cs.fontFamily || '"Inter Variable", Inter, sans-serif'
  const parsedSize = Math.min(w * 0.18, h * 0.3)
  const scaleY = 1.06
  const letterSpacingEm = -0.055

  // Measure exact width with Canvas 2D so fontSize matches ParticleWordmark identically
  const off = document.createElement('canvas')
  const octx = off.getContext('2d')
  if (!octx) {
    finishIntro()
    return
  }
  const setFont = (c: CanvasRenderingContext2D, px: number) => {
    c.font = `900 ${px}px ${family}`
    if ('letterSpacing' in c) {
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${letterSpacingEm * px}px`
    }
  }
  setFont(octx, 100)
  const w100 = Math.max(1, octx.measureText('BOREDLAB').width)
  const fontSize = Math.max(18, Math.min(parsedSize, (w * 0.96 * 100) / w100))

  setFont(octx, fontSize)
  const metrics = octx.measureText('BOREDLAB')
  const asc = metrics.actualBoundingBoxAscent || fontSize * 0.72
  const desc = metrics.actualBoundingBoxDescent || 0
  const baseline = h * 0.5 + (asc - desc) / 2

  introViewBox.value = `0 0 ${w} ${h}`
  introFontSize.value = fontSize
  introBaselineY.value = baseline
  introScaleTransform.value = `translate(0, ${h / 2}) scale(1, ${scaleY}) translate(0, ${-h / 2})`
  introBandTop.value = Math.max(0, Math.floor(baseline - asc - fontSize * 0.12))
  introBandHeight.value = Math.ceil(asc + desc + fontSize * 0.24)

  await nextTick()
  const measureEl = measureSvgRef.value
  if (!measureEl) {
    finishIntro()
    return
  }

  const word = 'BOREDLAB'
  const items: IntroGlyph[] = []
  for (let i = 0; i < word.length; i++) {
    const start = measureEl.getStartPositionOfChar(i)
    const end = measureEl.getEndPositionOfChar(i)
    items.push({
      char: word[i]!,
      x: start.x,
      y: baseline,
      w: Math.max(4, end.x - start.x),
    })
  }
  introGlyphs.value = items
  isIntroReady.value = true
  await nextTick()

  const tl = gsap.timeline({
    onComplete: finishIntro,
  })
  introTl = tl

  const dashLen = Math.round(fontSize * 4.8)
  const tipLen = Math.max(20, Math.round(fontSize * 0.36))
  const stagger = 0.11
  const waveTop = introBandTop.value - fontSize * 0.08
  const waveBottom = introBandTop.value + introBandHeight.value + fontSize * 0.08

  // 0.0 -> 0.12s: Pure black beat (no logo, nothing)
  // 0.12s+: Slower sequential outer-only SVG outline draw + white pen-tip glow + bottom-up liquid fill
  introGlyphs.value.forEach((g, idx) => {
    const startAt = 0.12 + idx * stagger

    if (g.strokeRef) {
      gsap.set(g.strokeRef, { strokeDasharray: dashLen, strokeDashoffset: dashLen, opacity: 1 })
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
          duration: 0.3,
          ease: 'power1.out',
        },
        2.28,
      )
    }

    if (g.glowRef) {
      gsap.set(g.glowRef, {
        strokeDasharray: `${tipLen} ${dashLen}`,
        strokeDashoffset: tipLen,
        opacity: 1,
      })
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
            evaporateProgress.value = Math.min(1, Math.max(0, self.progress / 0.92))
          },
          onLeave: () => {
            evaporateProgress.value = 1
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

        <div class="hero-title-shade" aria-hidden="true" />
        <h1
          ref="titleRef"
          class="hero-title hero-title--main"
          :class="{ 'hero-title--liquid': isHeroLiquidReady, 'hero-title--visible': isVideoRevealed }"
          aria-label="BOREDLAB"
        >
          BOREDLAB
        </h1>
        <ParticleWordmark
          v-if="isVideoRevealed"
          text="BOREDLAB"
          color="#f4f1ea"
          accent-color="#fec52d"
          :evaporate="evaporateProgress"
          @ready="isHeroLiquidReady = true"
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
            <filter id="intro-pen-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <mask id="intro-outer-mask" maskUnits="userSpaceOnUse">
              <rect x="-1000" y="-1000" width="6000" height="4000" fill="white" />
              <g :transform="introScaleTransform">
                <text
                  v-for="(g, i) in introGlyphs"
                  :key="`mk-${i}`"
                  :x="g.x"
                  :y="g.y"
                  class="particle-intro__glyph"
                  fill="black"
                  stroke="none"
                  :style="{ fontSize: `${introFontSize}px` }"
                >
                  {{ g.char }}
                </text>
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

          <g :transform="introScaleTransform">
            <text
              ref="measureSvgRef"
              x="50%"
              :y="introBaselineY"
              text-anchor="middle"
              class="particle-intro__glyph particle-intro__measure"
              :style="{ fontSize: `${introFontSize}px`, letterSpacing: `${-0.055 * introFontSize}px` }"
            >
              BOREDLAB
            </text>

            <template v-if="isIntroReady">
              <g mask="url(#intro-outer-mask)">
                <g v-for="(g, i) in introGlyphs" :key="`ig-stroke-${i}`">
                  <text
                    :ref="(el) => { if (g) g.strokeRef = el as SVGTextElement | null }"
                    :x="g.x"
                    :y="g.y"
                    class="particle-intro__glyph particle-intro__outline"
                    :style="{ fontSize: `${introFontSize}px` }"
                  >
                    {{ g.char }}
                  </text>

                  <text
                    :ref="(el) => { if (g) g.glowRef = el as SVGTextElement | null }"
                    :x="g.x"
                    :y="g.y"
                    class="particle-intro__glyph particle-intro__glow"
                    filter="url(#intro-pen-glow)"
                    :style="{ fontSize: `${introFontSize}px` }"
                  >
                    {{ g.char }}
                  </text>
                </g>
              </g>

              <g v-for="(g, i) in introGlyphs" :key="`ig-fill-${i}`">
                <text
                  :x="g.x"
                  :y="g.y"
                  class="particle-intro__glyph particle-intro__fill"
                  :clip-path="`url(#intro-liquid-clip-${i})`"
                  :style="{ fontSize: `${introFontSize}px` }"
                >
                  {{ g.char }}
                </text>
              </g>
            </template>
          </g>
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
  height: 100%;
  inset: 0;
  overflow: hidden;
  position: absolute;
  width: 100%;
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
  color: #f4f1ea;
  font-family: var(--font-sans);
  font-size: min(18vw, 30vh);
  font-weight: 900;
  left: 50%;
  letter-spacing: -0.055em;
  line-height: 0.85;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  text-transform: uppercase;
  top: 50%;
  transform: translate(-50%, -50%) scaleY(1.06);
  transition: opacity 0.45s ease;
  user-select: none;
  white-space: nowrap;
  z-index: 4;
}

.hero-title--visible {
  opacity: 1;
}

.hero-title--liquid {
  opacity: 0 !important;
  visibility: hidden;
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

.particle-intro__glyph {
  font-family: var(--font-sans);
  font-weight: 900;
  shape-rendering: geometricPrecision;
  text-rendering: geometricPrecision;
}

.particle-intro__measure {
  fill: transparent;
  opacity: 0;
  stroke: none;
}

.particle-intro__outline {
  fill: none;
  stroke: #f4f1ea;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 3.4px;
}

.particle-intro__glow {
  fill: none;
  stroke: #ffffff;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 5px;
}

.particle-intro__fill {
  fill: #f4f1ea;
  stroke: none;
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
