<script setup lang="ts">
import type gsapType from 'gsap'
import { registerVideo, unregisterVideo } from '~/utils/video-manager'

const ParticleWordmark = defineAsyncComponent(() => import('~/components/ui/ParticleWordmark.vue'))

const nuxtApp = useNuxtApp()
const { setTheme } = useHeaderTheme()
const { stop: stopLenis, start: startLenis } = useLenis()
const { reducedMotion } = useReducedMotion()
const heroBuffered = useState<boolean>('boredlab-hero-buffered', () => false)

const sectionRef = ref<HTMLElement | null>(null)
const stickyRef = ref<HTMLElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)
const introCanvasRef = ref<HTMLCanvasElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)
const titleRef = ref<HTMLElement | null>(null)

const isIntroPlaying = ref(false)
const isIntroDone = ref(false)
const isVideoRevealed = ref(false)
const isHeroLiquidReady = ref(false)
const isHeroActive = ref(true)
const isVideoPaused = ref(false)
const evaporateProgress = ref(0)
const loadPct = ref(0)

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
  isIntroPlaying.value = false
  isIntroDone.value = true
  isVideoRevealed.value = true
  heroBuffered.value = true
  loadPct.value = 100
  playVideo(!videoWarm)
  unlockScroll()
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
  const canvas = introCanvasRef.value
  const overlay = overlayRef.value
  if (reducedMotion.value || !gsap || !canvas || !overlay) {
    finishIntro()
    return
  }

  isIntroPlaying.value = true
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

  // Wait briefly for Inter Variable display font so the white border & particles match ParticleWordmark
  await Promise.race([
    document.fonts?.load('900 180px "Inter Variable"').catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 450)),
  ])
  if (finished) return

  const rect = overlay.getBoundingClientRect()
  const w = Math.max(1, Math.round(rect.width))
  const h = Math.max(1, Math.round(rect.height))
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    finishIntro()
    return
  }

  const cs = getComputedStyle(overlay)
  const family = cs.fontFamily || '"Inter Variable", Inter, sans-serif'
  const parsedSize = Math.min(w * 0.18, h * 0.3)
  const scaleY = 1.06
  const letterSpacingEm = -0.055

  const off = document.createElement('canvas')
  off.width = w
  off.height = h
  const octx = off.getContext('2d', { willReadFrequently: true })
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

  octx.save()
  octx.translate(0, h / 2)
  octx.scale(1, scaleY)
  octx.translate(0, -h / 2)
  octx.textAlign = 'center'
  octx.textBaseline = 'alphabetic'
  octx.fillStyle = '#fff'
  octx.fillText('BOREDLAB', w / 2, baseline)
  octx.restore()

  const step = Math.max(4, Math.round(fontSize / 34))
  const pSize = Math.max(2, step * 0.62)

  // Clean outer-only border matching ParticleWordmark (punches out overlapping glyph interiors)
  const borderOff = document.createElement('canvas')
  borderOff.width = w
  borderOff.height = h
  const bctx = borderOff.getContext('2d')
  if (bctx) {
    bctx.save()
    bctx.translate(0, h / 2)
    bctx.scale(1, scaleY)
    bctx.translate(0, -h / 2)
    setFont(bctx, fontSize)
    bctx.textAlign = 'center'
    bctx.textBaseline = 'alphabetic'
    bctx.lineJoin = 'round'
    bctx.lineWidth = Math.max(2.4, fontSize * 0.015)
    bctx.strokeStyle = '#f4f1ea'
    bctx.strokeText('BOREDLAB', w / 2, baseline)
    bctx.globalCompositeOperation = 'destination-out'
    bctx.fillStyle = '#fff'
    bctx.fillText('BOREDLAB', w / 2, baseline)
    bctx.restore()
  }

  const letterTop = h / 2 + (baseline - asc - h / 2) * scaleY
  const letterBottom = h / 2 + (baseline + desc - h / 2) * scaleY
  const bandTop = Math.max(0, Math.floor(letterTop - 2))
  const bandBottom = Math.min(h, Math.ceil(letterBottom + 2))
  const bandHeight = Math.max(1, bandBottom - bandTop)
  // Read only the tight wordmark band instead of the full viewport canvas
  const imgData = octx.getImageData(0, bandTop, w, bandHeight).data

  const word = 'BOREDLAB'
  const wTotal = Math.max(1, metrics.width)
  const wordLeft = w / 2 - wTotal / 2
  const glyphBoxes: Array<{ x0: number; x1: number }> = []
  for (let i = 0; i < word.length; i++) {
    const preW = i === 0 ? 0 : octx.measureText(word.slice(0, i)).width
    const nextW = octx.measureText(word.slice(0, i + 1)).width
    const x0 = i === 0 ? wordLeft - fontSize * 0.08 : wordLeft + preW
    const x1 = i === word.length - 1 ? wordLeft + wTotal + fontSize * 0.08 : wordLeft + nextW
    glyphBoxes.push({ x0, x1 })
  }

  // Pre-render one radial glow sprite once instead of calling createRadialGradient 8x per frame
  const beamW = Math.max(12, Math.round(w * 0.016))
  const glowSprite = document.createElement('canvas')
  glowSprite.width = beamW * 2
  glowSprite.height = 64
  const gctx = glowSprite.getContext('2d')
  if (gctx) {
    const grad = gctx.createRadialGradient(beamW, 32, 0, beamW, 32, beamW)
    grad.addColorStop(0, 'rgba(254, 197, 45, 0.78)')
    grad.addColorStop(1, 'rgba(254, 197, 45, 0)')
    gctx.fillStyle = grad
    gctx.fillRect(0, 0, glowSprite.width, glowSprite.height)
  }

  interface IntroDot {
    tx: number
    ty: number
    delay: number
  }
  const letterHeight = Math.max(1, letterBottom - letterTop)
  const scanStartX = Math.max(0, Math.floor(glyphBoxes[0]!.x0))
  const scanEndX = Math.min(w, Math.ceil(glyphBoxes[glyphBoxes.length - 1]!.x1))
  const dots: IntroDot[] = []
  for (let row = 0; row < bandHeight; row += step) {
    const y = bandTop + row
    const localY = Math.min(1, Math.max(0, (y - letterTop) / letterHeight))
    const rowOffset = row * w
    let gi = 0
    for (let x = scanStartX; x < scanEndX; x += step) {
      if (imgData[(rowOffset + x) * 4 + 3]! > 128) {
        while (gi < glyphBoxes.length - 1 && x > glyphBoxes[gi]!.x1) gi++
        const g = glyphBoxes[gi]!
        const localX = Math.min(1, Math.max(0, (x - g.x0) / Math.max(1, g.x1 - g.x0)))
        dots.push({
          tx: x,
          ty: y,
          // System-matrix compile: every letter generates its particles simultaneously
          delay: localY * 0.36 + localX * 0.22 + Math.random() * 0.22,
        })
      }
    }
  }

  const AMBER_STYLES = [
    'rgba(254, 197, 45, 0.35)',
    'rgba(254, 197, 45, 0.65)',
    'rgba(254, 197, 45, 0.9)',
    'rgba(254, 197, 45, 1)',
  ] as const
  const WHITE_STYLES = [
    'rgba(244, 241, 234, 0.6)',
    'rgba(244, 241, 234, 0.82)',
    'rgba(244, 241, 234, 1)',
  ] as const

  const drawFrame = (borderProg: number, fillProg: number, borderAlpha: number) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    // 1. Simultaneous per-letter border generation (each letter boots into the system in parallel)
    if (borderProg > 0.005 && borderAlpha > 0.01) {
      ctx.save()
      ctx.beginPath()
      for (let i = 0; i < glyphBoxes.length; i++) {
        const g = glyphBoxes[i]!
        const gw = Math.max(0, (g.x1 - g.x0) * borderProg)
        ctx.rect(g.x0, 0, gw, h)
      }
      ctx.clip()

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalAlpha = borderAlpha
      ctx.drawImage(borderOff, 0, 0, canvas.width, canvas.height)

      // Subtle #fec52d system scan crest on each letter's advancing border edge
      if (borderProg < 0.995) {
        ctx.globalCompositeOperation = 'source-atop'
        const spriteW = beamW * 2 * dpr
        const spriteTop = bandTop * dpr
        const spriteH = bandHeight * dpr
        for (let i = 0; i < glyphBoxes.length; i++) {
          const g = glyphBoxes[i]!
          const edgeX = (g.x0 + (g.x1 - g.x0) * borderProg) * dpr
          ctx.drawImage(glowSprite, edgeX - spriteW * 0.5, spriteTop, spriteW, spriteH)
        }
      }
      ctx.restore()
    }

    // 2. Particles generate IN PLACE inside the completed border (no throwing or falling)
    if (fillProg > 0.001) {
      const popSpan = 0.26
      const head = fillProg * (0.8 + popSpan)
      let lastStyle = ''
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]!
        const t = (head - d.delay) / popSpan
        if (t <= 0) continue
        const clampedT = t >= 1 ? 1 : t

        // Crisp pop-in overshoot at target pixel (0 -> 1.35 -> 1.0)
        const s = clampedT < 0.65 ? (clampedT / 0.65) * 1.35 : 1.35 - ((clampedT - 0.65) / 0.35) * 0.35
        const size = pSize * s
        let style: string
        if (clampedT < 0.72) {
          const idx = clampedT < 0.25 ? 0 : clampedT < 0.45 ? 1 : clampedT < 0.62 ? 2 : 3
          style = AMBER_STYLES[idx]!
        } else {
          const idx = clampedT < 0.84 ? 0 : clampedT < 0.95 ? 1 : 2
          style = WHITE_STYLES[idx]!
        }
        if (style !== lastStyle) {
          ctx.fillStyle = style
          lastStyle = style
        }
        ctx.fillRect(d.tx - size * 0.5, d.ty - size * 0.5, size, size)
      }
    }
  }

  // Start pure black: no logo, nothing
  drawFrame(0, 0, 1)

  const state = { borderProg: 0, fill: 0, borderAlpha: 1, pct: 0 }
  const tl = gsap.timeline({
    onComplete: finishIntro,
  })
  introTl = tl

  // 0.0 -> 0.08s: Pure black beat (no logo, nothing)
  // 0.08 -> 0.78s: White BOREDLAB border generates simultaneously across every letter
  tl.to(
    state,
    {
      borderProg: 1,
      pct: 50,
      duration: 0.7,
      ease: 'power2.inOut',
      onUpdate: () => {
        loadPct.value = Math.round(state.pct)
        drawFrame(state.borderProg, state.fill, state.borderAlpha)
      },
    },
    0.08,
  )

  tl.call(warmHeroVideo, undefined, 0.3)

  // 0.78 -> 1.42s: After border is completely generated, particles materialize in-place inside every letter
  tl.to(
    state,
    {
      fill: 1,
      pct: 100,
      duration: 0.64,
      ease: 'power2.out',
      onUpdate: () => {
        loadPct.value = Math.round(state.pct)
        drawFrame(state.borderProg, state.fill, state.borderAlpha)
      },
    },
    0.78,
  )

  // 1.42 -> 1.85s: Border fades away and main hero + header appear seamlessly
  tl.to(
    state,
    {
      borderAlpha: 0,
      duration: 0.28,
      ease: 'power2.out',
      onUpdate: () => drawFrame(state.borderProg, state.fill, state.borderAlpha),
    },
    1.42,
  )

  tl.call(
    () => {
      document.documentElement.classList.remove('is-intro-active')
      isVideoRevealed.value = true
      playVideo(!videoWarm)
    },
    undefined,
    1.45,
  )

  tl.to(
    overlay,
    {
      opacity: 0,
      duration: 0.45,
      ease: 'expo.out',
    },
    1.5,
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

      <!-- Pure Black Intro: White BOREDLAB Border Filling Up With Particles -->
      <div v-if="!isIntroDone" ref="overlayRef" class="particle-intro">
        <canvas ref="introCanvasRef" class="particle-intro__canvas" aria-hidden="true" />

        <div class="particle-intro__footer ed-label">
          <span>BOREDLAB&reg; &mdash; {{ String(loadPct).padStart(3, '0') }}%</span>
          <button
            v-if="isIntroPlaying"
            type="button"
            class="intro-skip ed-label"
            aria-label="Skip intro animation"
            @click="skipIntro"
          >
            SKIP &rarr;
          </button>
        </div>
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
  opacity: 0;
}

/* ── Pure Black Particle-Fill Intro ──────────────────────────────────────── */
.particle-intro {
  background-color: #000000;
  inset: 0;
  position: absolute;
  z-index: 10;
}

.particle-intro__canvas {
  display: block;
  height: 100%;
  inset: 0;
  pointer-events: none;
  position: absolute;
  width: 100%;
}

.particle-intro__footer {
  align-items: center;
  bottom: 2.2rem;
  display: flex;
  justify-content: space-between;
  left: 2.2rem;
  pointer-events: none;
  position: absolute;
  right: 2.2rem;
}

@media (min-width: 1024px) {
  .particle-intro__footer {
    left: 2.4vw;
    right: 2.4vw;
  }
}

.ed-label {
  color: rgba(244, 241, 234, 0.82);
  font-family: var(--font-sans);
  font-size: 1.05rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.intro-skip {
  background: rgba(0, 0, 0, 0.72);
  border: 1px solid rgba(244, 241, 234, 0.28);
  cursor: pointer;
  padding: 0.7rem 1.2rem;
  pointer-events: auto;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.intro-skip:hover {
  background: rgba(254, 197, 45, 0.16);
  border-color: var(--c-signal);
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
