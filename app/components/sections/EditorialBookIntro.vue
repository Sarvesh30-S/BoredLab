<script setup lang="ts">
/*
 * Cinematic book-opening intro.
 *
 * 01  A closed red hardcover rises out of the dark.
 * 02  The cover swings open and the pages riffle past.
 * 03  On the last spread the name prints itself, letter by letter.
 * 04  The book turns 90° and the camera dives in until the open spread covers
 *     the screen: the page becomes the full-screen hero video with BOREDLAB
 *     centred on it.
 *
 * The final spread is real DOM (video, controls, heading). During the intro it
 * is glued onto the WebGL book with CSS 3D transforms computed from the same
 * camera, so it rotates and zooms with the book and lands exactly full-screen:
 * no swap, no jump.
 */
import type * as THREEType from '~/utils/three-book'
import type gsapType from 'gsap'
import { registerVideo, unregisterVideo } from '~/utils/video-manager'

const ParticleWordmark = defineAsyncComponent(() => import('~/components/ui/ParticleWordmark.vue'))

const sectionRef = ref<HTMLElement | null>(null)
const stickyRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const viewRef = ref<HTMLElement | null>(null)
const camRef = ref<HTMLElement | null>(null)
const spreadRef = ref<HTMLElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)
const timecodeRef = ref<HTMLElement | null>(null)
const hudRef = ref<HTMLElement | null>(null)
const vignetteRef = ref<HTMLElement | null>(null)
const grainRef = ref<HTMLElement | null>(null)
const mangaBgRef = ref<HTMLElement | null>(null)
const mangaBaseImgRef = ref<HTMLImageElement | null>(null)
const mangaPieceRefs = ref<HTMLElement[]>([])
const titleRef = ref<HTMLElement | null>(null)

const mangaBgSrc = '/media/intro/manga-bg-dense.webp'
const heroPosterSrc = '/media/video/vid-home-hero-poster.webp'
const isMobileViewport = ref(false)
const heroVideoPreload = ref<'none' | 'metadata' | 'auto'>('none')
/*
 * Hero source follows the device/network tier (utils/perf-tier.ts):
 * HIGH 1080p (720p on small screens), MEDIUM 720p, LOW 480p. A missing file
 * falls back to the next better one. Until mount the SSR source is kept so
 * hydration matches; preload is 'none' then, so nothing downloads early.
 */
const HERO_SRC = {
  full: '/media/video/vid-home-hero.mp4',
  medium: '/media/video/vid-home-hero-mobile.mp4',
  low: '/media/video/vid-home-hero-480.mp4',
}
const { renderTier, videoTier } = usePerfTier()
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

// 6 interlocking jagged torn-paper shards that share exact tear boundaries (+0.4% overlap)
// so when they fly in and attach, they lock into one seamless continuous manga page.
const MANGA_PIECES = [
  {
    clip: 'polygon(0% 0%, 33.6% 0%, 32.2% 14%, 34.6% 28%, 32.5% 40%, 35.1% 52%, 22% 49.4%, 11% 51.8%, 0% 49.8%)',
    fromX: '-16vw',
    fromY: '-18vh',
    fromRot: -7,
    delay: 0,
  },
  {
    clip: 'polygon(33.0% 0%, 67.2% 0%, 68.5% 15%, 66.1% 30%, 68.2% 42%, 66.4% 51%, 52% 49.2%, 34.4% 52.3%, 31.9% 40%, 34.1% 28%, 31.6% 14%)',
    fromX: '2vw',
    fromY: '-24vh',
    fromRot: 5,
    delay: 0.06,
  },
  {
    clip: 'polygon(66.6% 0%, 100% 0%, 100% 50.4%, 84% 48.6%, 66.0% 51.2%, 67.8% 42%, 65.6% 30%, 67.9% 15%)',
    fromX: '18vw',
    fromY: '-16vh',
    fromRot: 8,
    delay: 0.12,
  },
  {
    clip: 'polygon(0% 49.2%, 11% 51.2%, 22% 48.8%, 35.1% 51.5%, 32.7% 66%, 34.4% 80%, 32.1% 92%, 33.8% 100%, 0% 100%)',
    fromX: '-20vw',
    fromY: '16vh',
    fromRot: 6,
    delay: 0.08,
  },
  {
    clip: 'polygon(34.4% 51.5%, 52% 48.6%, 66.4% 50.5%, 68.1% 65%, 65.9% 79%, 68.4% 92%, 66.7% 100%, 33.2% 100%, 31.6% 92%, 33.9% 80%, 32.2% 66%)',
    fromX: '-3vw',
    fromY: '24vh',
    fromRot: -5,
    delay: 0.14,
  },
  {
    clip: 'polygon(65.8% 50.6%, 84% 48.0%, 100% 49.8%, 100% 100%, 66.1% 100%, 67.8% 92%, 65.4% 79%, 67.6% 65%)',
    fromX: '16vw',
    fromY: '18vh',
    fromRot: -7,
    delay: 0.18,
  },
] as const

const { reducedMotion } = useReducedMotion()
const { setTheme } = useHeaderTheme()
const { start: startLenis, stop: stopLenis } = useLenis()
const nuxtApp = useNuxtApp()
const bookIntroPlayed = useState<boolean>('boredlab-book-intro-played', () => false)
const heroBuffered = useState<boolean>('boredlab-hero-buffered', () => false)

const STAGES = ['', 'COVER', 'PAGES', 'PRINT', 'FILM'] as const
const stageIndex = ref(1)
const isIntroPlaying = ref(false)
// 0 = playing on its own, 1 = waiting for scroll to open the book,
// 2 = waiting for scroll to turn the pages
const isSpreadVisible = ref(false)
const isHeroLiquidReady = ref(false)
const evaporateProgress = ref(0)
const isBookActive = ref(true)
const isVideoPaused = ref(false)
// The hero video stays dark until the BOREDLAB title has settled on screen.
const isVideoRevealed = ref(false)
const currentTimeSec = ref(0)
const durationSec = ref(0)

const formatTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '0:00'
  const mins = Math.floor(s / 60)
  const secs = Math.floor(s % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const progressPercent = computed(() => {
  if (!durationSec.value) return 0
  return Math.min(100, Math.max(0, (currentTimeSec.value / durationSec.value) * 100))
})

const toggleVideoPlayback = () => {
  const el = videoRef.value
  if (!el) return
  if (el.paused) {
    el.play().catch(() => {})
    isVideoPaused.value = false
  } else {
    el.pause()
    isVideoPaused.value = true
  }
}

const onTimeUpdate = () => {
  const el = videoRef.value
  if (!el) return
  currentTimeSec.value = el.currentTime
  if (Number.isFinite(el.duration) && el.duration > 0) durationSec.value = el.duration
}

const onLoadedMetadata = () => {
  const el = videoRef.value
  if (!el) return
  if (Number.isFinite(el.duration) && el.duration > 0) durationSec.value = el.duration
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
    } catch {
      // metadata not ready yet
    }
  }
  el.play().catch(() => {})
  isVideoPaused.value = false
}

// ─── Print palette & type ───────────────────────────────────────────────────

const PAPER = '#ebe5d9'
const INK = '#111111'
const RED = '#fec52d'
const RED_DEEP = '#d9a012'
const DARK = '#141414'
const FONT = '"Inter Variable", Inter, -apple-system, BlinkMacSystemFont, sans-serif'
const MONO = FONT

type Ctx = CanvasRenderingContext2D
type Side = 'left' | 'right'

let grainTile: HTMLCanvasElement | null = null
const getGrain = () => {
  if (grainTile) return grainTile
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const img = g.createImageData(128, 128)
  for (let i = 0; i < 128 * 128; i++) {
    const v = Math.random() * 255
    img.data[i * 4] = v
    img.data[i * 4 + 1] = v
    img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 16
  }
  g.putImageData(img, 0, 0)
  grainTile = c
  return c
}

const paperBases = new Map<string, HTMLCanvasElement>()
const fillPaper = (ctx: Ctx, w: number, h: number, color = PAPER) => {
  const key = `${w}x${h}:${color}`
  let base = paperBases.get(key)
  if (!base) {
    base = document.createElement('canvas')
    base.width = w
    base.height = h
    const bctx = base.getContext('2d')!
    bctx.fillStyle = color
    bctx.fillRect(0, 0, w, h)
    const pattern = bctx.createPattern(getGrain(), 'repeat')
    if (pattern) {
      bctx.fillStyle = pattern
      bctx.fillRect(0, 0, w, h)
    }
    paperBases.set(key, base)
  }
  ctx.drawImage(base, 0, 0)
}

/* Soft shading where the page curves into the spine. */
const shadeGutter = (ctx: Ctx, w: number, h: number, side: Side) => {
  const gw = w * 0.14
  const g =
    side === 'left'
      ? ctx.createLinearGradient(w, 0, w - gw, 0)
      : ctx.createLinearGradient(0, 0, gw, 0)
  g.addColorStop(0, 'rgba(0,0,0,0.22)')
  g.addColorStop(0.35, 'rgba(0,0,0,0.07)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(side === 'left' ? w - gw : 0, 0, gw, h)
}

const mono = (
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  align: CanvasTextAlign = 'left',
) => {
  ctx.font = `500 ${size}px ${MONO}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(text, x, y)
  ctx.textAlign = 'left'
}

/* Draws a word squeezed/stretched to fill a box exactly: the condensed poster look. */
const fitWord = (
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) => {
  ctx.font = `900 200px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  const m = ctx.measureText(text)
  const tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
  const th = m.actualBoundingBoxAscent
  if (!tw || !th) return
  ctx.save()
  ctx.translate(x, y + h)
  ctx.scale(w / tw, h / th)
  ctx.fillStyle = color
  ctx.fillText(text, m.actualBoundingBoxLeft, 0)
  ctx.restore()
}

const arrow = (ctx: Ctx, x: number, y: number, s: number, color: string, lw: number) => {
  ctx.strokeStyle = color
  ctx.lineWidth = lw
  ctx.lineCap = 'square'
  ctx.beginPath()
  ctx.moveTo(x, y + s)
  ctx.lineTo(x + s, y)
  ctx.moveTo(x + s * 0.3, y)
  ctx.lineTo(x + s, y)
  ctx.lineTo(x + s, y + s * 0.7)
  ctx.stroke()
}

/* Dark "photo" placeholder (no third-party imagery: drawn shapes only). */
const plate = (ctx: Ctx, x: number, y: number, w: number, h: number, label: string, u: number) => {
  const g = ctx.createLinearGradient(x, y, x, y + h)
  g.addColorStop(0, '#2b2b2b')
  g.addColorStop(1, '#0f0f0f')
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = '#cfc9bd'
  ctx.beginPath()
  ctx.moveTo(x + w * 0.05, y + h)
  ctx.lineTo(x + w * 0.45, y + h * 0.3)
  ctx.lineTo(x + w * 0.95, y + h)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a5a5a'
  ctx.beginPath()
  ctx.moveTo(x + w * 0.45, y + h * 0.3)
  ctx.lineTo(x + w * 0.66, y + h)
  ctx.lineTo(x + w * 0.95, y + h)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  ctx.fillRect(x, y + h * 0.18, w, h * 0.06)
  mono(ctx, label, x + 2 * u, y + h - 2 * u, 2.2 * u, 'rgba(236,230,218,0.75)')
}

// ─── Page designs (fronts are right-hand pages, backs are left-hand pages) ───

type Design = (ctx: Ctx, w: number, h: number, u: number) => void

const designTitle: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h)
  mono(ctx, 'BOREDLAB®', 7 * u, 9 * u, 2.6 * u, INK)
  mono(ctx, 'VOL. 01', w - 7 * u, 9 * u, 2.6 * u, INK, 'right')
  const s = 46 * u
  const sx = (w - s) / 2
  const sy = h * 0.3
  ctx.fillStyle = RED
  ctx.fillRect(sx, sy, s, s)
  fitWord(ctx, 'B', sx + s * 0.2, sy + s * 0.16, s * 0.6, s * 0.68, PAPER)
  mono(ctx, 'AN EXPERIMENTAL', 7 * u, h - 12 * u, 2.4 * u, INK)
  mono(ctx, 'CREATIVE STUDIO', 7 * u, h - 8.6 * u, 2.4 * u, INK)
  arrow(ctx, w - 14 * u, h - 15 * u, 6 * u, INK, 0.7 * u)
}

const designStack = (words: string[], colors: string[], bg = PAPER): Design => (ctx, w, h, u) => {
  fillPaper(ctx, w, h, bg)
  const top = h * 0.14
  const lineH = (h * 0.76) / words.length
  words.forEach((word, i) => {
    fitWord(ctx, word, 6 * u, top + i * lineH, w - 12 * u, lineH * 0.84, colors[i % colors.length]!)
  })
  mono(ctx, 'IDEAS — EXP — DESIGN — DEV', 6 * u, 8 * u, 2.2 * u, bg === PAPER ? INK : PAPER)
}

const designBlob: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h)
  ctx.fillStyle = RED
  ctx.beginPath()
  ctx.ellipse(w * 0.46, h * 0.3, w * 0.36, h * 0.17, -0.35, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(w * 0.72, h * 0.22, w * 0.14, 0, Math.PI * 2)
  ctx.fill()
  plate(ctx, w * 0.3, h * 0.5, w * 0.6, h * 0.3, 'PLATE 01', u)
  mono(ctx, '02', w - 7 * u, 8 * u, 2.2 * u, INK, 'right')
  ctx.fillStyle = 'rgba(17,17,17,0.5)'
  ctx.fillRect(w * 0.3, h * 0.84, w * 0.42, 0.3 * u)
  ctx.fillRect(w * 0.3, h * 0.86, w * 0.3, 0.3 * u)
}

const designNumber = (num: string, label: string, bg: string, fg: string): Design => (ctx, w, h, u) => {
  fillPaper(ctx, w, h, bg)
  fitWord(ctx, num, 6 * u, h * 0.2, w - 12 * u, h * 0.56, fg)
  mono(ctx, label, 6 * u, 8 * u, 2.4 * u, fg)
  mono(ctx, 'BOREDLAB®', w - 6 * u, h - 6 * u, 2.2 * u, fg, 'right')
}

const designIndex: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h)
  mono(ctx, 'INDEX', 7 * u, 9 * u, 2.6 * u, INK)
  const items = ['FILM', 'BRAND', 'MOTION', 'DESIGN', 'DEV', 'EXPERIMENTS']
  items.forEach((item, i) => {
    const y = h * 0.24 + i * h * 0.11
    ctx.fillStyle = INK
    ctx.font = `800 ${7.4 * u}px ${FONT}`
    ctx.fillText(item, 7 * u, y)
    mono(ctx, `0${i + 1}`, w - 7 * u, y, 2.6 * u, RED, 'right')
    ctx.fillStyle = 'rgba(17,17,17,0.35)'
    ctx.fillRect(7 * u, y + 2.4 * u, w - 14 * u, 0.25 * u)
  })
}

const designNight: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h, DARK)
  ctx.strokeStyle = 'rgba(236,230,218,0.16)'
  ctx.lineWidth = 0.2 * u
  for (let i = 1; i < 6; i++) {
    ctx.beginPath()
    ctx.moveTo((w / 6) * i, 0)
    ctx.lineTo((w / 6) * i, h)
    ctx.stroke()
  }
  fitWord(ctx, 'LAB', 6 * u, h * 0.36, w - 12 * u, h * 0.3, RED)
  mono(ctx, 'EXPERIMENT N° 02', 6 * u, 8 * u, 2.4 * u, PAPER)
  mono(ctx, '+', 6 * u, h - 6 * u, 4 * u, PAPER)
  mono(ctx, '+', w - 6 * u, h - 6 * u, 4 * u, PAPER, 'right')
}

const designCircle: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h)
  ctx.fillStyle = RED
  ctx.beginPath()
  ctx.arc(w * 0.5, h * 0.36, w * 0.32, 0, Math.PI * 2)
  ctx.fill()
  fitWord(ctx, 'PLAY', 6 * u, h * 0.7, w - 12 * u, h * 0.18, INK)
  mono(ctx, '03', w - 7 * u, 8 * u, 2.2 * u, INK, 'right')
}

const designPlateFull: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h)
  plate(ctx, 6 * u, 6 * u, w - 12 * u, h - 22 * u, 'PLATE 02', u)
  mono(ctx, 'STILL — VOL. 01', 6 * u, h - 8 * u, 2.4 * u, INK)
}

const designVertical = (word: string, bg: string, fg: string): Design => (ctx, w, h, u) => {
  fillPaper(ctx, w, h, bg)
  ctx.save()
  ctx.translate(w * 0.5, h * 0.5)
  ctx.rotate(-Math.PI / 2)
  fitWord(ctx, word, -h * 0.42, -w * 0.36, h * 0.84, w * 0.72, fg)
  ctx.restore()
  mono(ctx, 'BOREDLAB®', 6 * u, 8 * u, 2.2 * u, fg)
}

const designCode: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h)
  fitWord(ctx, 'DEV', 6 * u, h * 0.12, w - 12 * u, h * 0.3, INK)
  for (let i = 0; i < 14; i++) {
    const lw = (0.25 + ((i * 37) % 60) / 100) * (w - 12 * u)
    ctx.fillStyle = i % 5 === 0 ? RED : 'rgba(17,17,17,0.55)'
    ctx.fillRect(6 * u + (i % 3) * 3 * u, h * 0.5 + i * 2.9 * u, lw, 1.1 * u)
  }
}

const designDots: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h, RED)
  ctx.fillStyle = PAPER
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 5; c++) {
      const rad = (1.2 + ((r + c) % 4) * 1.4) * u
      ctx.beginPath()
      ctx.arc(w * (0.18 + c * 0.16), h * (0.14 + r * 0.12), rad, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

/* Nine flipping pages. FRONTS[i] faces up on the right, BACKS[i] lands on the
 * left once page i has turned. The last back is the live "print" page. */
const FRONTS: Design[] = [
  designTitle,
  designBlob,
  designIndex,
  designCircle,
  designStack(['IDEAS', 'IN', 'MOTION'], [INK, INK, RED]),
  designVertical('DESIGN', DARK, PAPER),
  designDots,
  designStack(['EXP'], [RED]),
  designVertical('LAB', INK, RED),
]
const BACKS: Design[] = [
  designStack(['IDEAS', 'EXP', 'DESIGN', 'DEV'], [INK]),
  designNumber('01', 'CONTENTS', RED, PAPER),
  designNight,
  designPlateFull,
  designNumber('03', 'CHAPTER', RED, PAPER),
  designCode,
  designPlateFull,
  designNumber('04', 'CHAPTER', PAPER, INK),
]
const PAGE_COUNT = FRONTS.length
// One extra page sits under the others: its front is the printed BOREDLAB
// page, its back carries the hero video. It turns last.
const TOTAL_PAGES = PAGE_COUNT + 1
const REEL_PAGE = PAGE_COUNT

/* ── The final spread ───────────────────────────────────────────────────────
 * The Bored Monkey logo, printed across both pages and centred on the spine.
 * Positions are in "spread units": 0 is the spine, a page is PRINT_SPAN wide
 * and PRINT_H tall. */
const PRINT_SPAN = 1.96
const PRINT_H = 2.6

// Full-resolution master: the logo spans a whole page, the 480px webp was stretched ~3x.
const PRINT_LOGO_SRC = '/media/brand/tbm-logo-ink.png'
let printLogo: HTMLImageElement | null = null
const loadPrintLogo = () =>
  new Promise<void>((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      printLogo = img
      resolve()
    }
    img.onerror = () => resolve()
    img.src = PRINT_LOGO_SRC
  })

/* Where the logo sits: as wide as the spread comfortably allows. */
const logoBox = () => {
  const aspect = printLogo ? printLogo.naturalWidth / printLogo.naturalHeight : 1299 / 228
  const width = Math.min(3.3, 0.9 * aspect)
  const height = width / aspect
  return { x: -width / 2, y: PRINT_H / 2 - height / 2, width, height }
}

// Paper and the small static labels, painted once per page size.
const printBases = new Map<string, HTMLCanvasElement>()
const getPrintBase = (w: number, h: number, side: Side) => {
  const key = `${side}${w}x${h}`
  let c = printBases.get(key)
  if (c) return c
  c = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const ctx = c.getContext('2d')!
  const u = w / 100
  fillPaper(ctx, w, h)
  ctx.fillStyle = 'rgba(17,17,17,0.45)'
  if (side === 'left') {
    mono(ctx, 'AN EXPERIMENTAL', 10 * u, 15 * u, 2.4 * u, INK)
    mono(ctx, 'CREATIVE STUDIO', 10 * u, 18.4 * u, 2.4 * u, INK)
    ctx.fillStyle = 'rgba(17,17,17,0.45)'
    ctx.fillRect(10 * u, h - 17 * u, w - 13 * u, 0.25 * u)
  } else {
    mono(ctx, 'VOL. 01', w - 10 * u, 15 * u, 2.4 * u, INK, 'right')
    ctx.fillStyle = 'rgba(17,17,17,0.45)'
    ctx.fillRect(3 * u, h - 17 * u, w - 13 * u, 0.25 * u)
    arrow(ctx, w - 16 * u, h - 15.5 * u, 5 * u, INK, 0.55 * u)
  }
  printBases.set(key, c)
  return c
}

const drawPrintPage = (ctx: Ctx, w: number, h: number, side: Side) => {
  const u = w / 100
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(getPrintBase(w, h, side), 0, 0)

  if (printLogo) {
    const box = logoBox()
    const kx = w / PRINT_SPAN
    const ky = h / PRINT_H
    const originX = side === 'left' ? -PRINT_SPAN : 0
    ctx.setTransform(kx, 0, 0, ky, -originX * kx, 0)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(printLogo, box.x, box.y, box.width, box.height)
  }

  // Gutter shading over the logo, so it curves into the spine.
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.textBaseline = 'alphabetic'
  shadeGutter(ctx, w, h, side)
  if (side === 'left') mono(ctx, 'PRESS — VOL. 01', 10 * u, h - 12.5 * u, 2.2 * u, INK)
}

/* Right-hand page revealed when the reel page turns. */
const designNowPlaying: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h)
  shadeGutter(ctx, w, h, 'right')
  mono(ctx, 'VOL. 01', w - 7 * u, 9 * u, 2.4 * u, INK, 'right')
  mono(ctx, 'FILM 01', 6 * u, 9 * u, 2.4 * u, INK)
  ctx.fillStyle = RED
  ctx.beginPath()
  ctx.moveTo(w * 0.38, h * 0.36)
  ctx.lineTo(w * 0.66, h * 0.5)
  ctx.lineTo(w * 0.38, h * 0.64)
  ctx.closePath()
  ctx.fill()
  mono(ctx, 'NOW PLAYING', w * 0.5, h * 0.74, 2.8 * u, INK, 'center')
  ctx.fillStyle = 'rgba(17,17,17,0.45)'
  ctx.fillRect(6 * u, h - 11 * u, w - 12 * u, 0.25 * u)
  mono(ctx, 'BOREDLAB®', 6 * u, h - 6.5 * u, 2.2 * u, INK)
  arrow(ctx, w - 13 * u, h - 9.5 * u, 5 * u, INK, 0.55 * u)
}

const designCover: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h, '#b82117')
  const spine = ctx.createLinearGradient(0, 0, 6 * u, 0)
  spine.addColorStop(0, 'rgba(0,0,0,0.38)')
  spine.addColorStop(0.55, 'rgba(255,255,255,0.08)')
  spine.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = spine
  ctx.fillRect(0, 0, 6 * u, h)

  ctx.fillStyle = '#ece6da'
  ctx.font = `700 ${3.2 * u}px ${FONT}`
  ctx.fillText('BOREDLAB®', 8.5 * u, 9.6 * u)
  mono(ctx, 'VOL. 01', w - 7 * u, 9.6 * u, 3 * u, '#ece6da', 'right')

  // Big cream "B" emblem
  ctx.fillStyle = '#e8e2d6'
  const bx = 17 * u
  const by = h * 0.2
  const bw = 66 * u
  const bh = h * 0.54
  ctx.beginPath()
  ctx.moveTo(bx, by)
  ctx.lineTo(bx + bw * 0.65, by)
  ctx.bezierCurveTo(bx + bw * 1.02, by, bx + bw * 1.02, by + bh * 0.46, bx + bw * 0.68, by + bh * 0.49)
  ctx.lineTo(bx + bw * 0.16, by + bh * 0.5)
  ctx.lineTo(bx + bw * 0.72, by + bh * 0.51)
  ctx.bezierCurveTo(bx + bw * 1.05, by + bh * 0.54, bx + bw * 1.05, by + bh, bx + bw * 0.65, by + bh)
  ctx.lineTo(bx, by + bh)
  ctx.closePath()
  ctx.fill()

  ;['AN', 'EXPERIMENTAL', 'CREATIVE', 'STUDIO'].forEach((line, i) => {
    mono(ctx, line, 8.5 * u, h - 15 * u + i * 3.3 * u, 2.4 * u, '#ece6da')
  })
  arrow(ctx, w - 14 * u, h - 13 * u, 6.5 * u, '#ece6da', 0.6 * u)
}

const designEndpaper: Design = (ctx, w, h, u) => {
  fillPaper(ctx, w, h, RED_DEEP)
  ctx.fillStyle = 'rgba(236,230,218,0.08)'
  ctx.font = `900 ${9 * u}px ${FONT}`
  for (let r = 0; r < 12; r++) {
    for (let c = 0; c < 6; c++) {
      ctx.fillText('B', c * 18 * u + (r % 2) * 9 * u, r * 12 * u + 8 * u)
    }
  }
  mono(ctx, 'BOREDLAB® — VOL. 01', w * 0.5, h - 7 * u, 2.4 * u, 'rgba(236,230,218,0.7)', 'center')
}

// ─── Three.js scene ─────────────────────────────────────────────────────────

const PAGE_W = 1.95
const PAGE_H = 2.6
const COVER_W = 2.03
const COVER_H = 2.7
const COVER_T = 0.04
const BLOCK_R = 0.085 // right paper block thickness
const BLOCK_L = 0.05 // left paper block thickness
const PAGE_DZ = 0.0042
const FOV = 30

let renderer: THREEType.WebGLRenderer | null = null
let scene: THREEType.Scene | null = null
let rafId = 0
let introTl: gsap.core.Timeline | null = null
let finished = false
let scrollLocked = false
let removeListeners: (() => void) | null = null

const lockScroll = () => {
  scrollLocked = true
  document.documentElement.style.overflow = 'hidden'
  stopLenis()
  window.scrollTo(0, 0)
}

const unlockScroll = () => {
  if (!scrollLocked) return
  scrollLocked = false
  document.documentElement.style.overflow = ''
  startLenis()
}

const disposeScene = () => {
  if (rafId) window.cancelAnimationFrame(rafId)
  rafId = 0
  scene?.traverse((obj) => {
    const mesh = obj as THREEType.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : []
    for (const m of mats) {
      const map = (m as THREEType.MeshLambertMaterial).map
      map?.dispose()
      m.dispose()
    }
  })
  scene = null
  renderer?.dispose()
  renderer = null
  paperBases.clear()
  printBases.clear()
}

/* Final state: plain DOM, no 3D transforms. */
const showSpreadStatic = () => {
  isSpreadVisible.value = true
  isIntroPlaying.value = false
  stageIndex.value = 4
  if (viewRef.value) viewRef.value.style.perspective = ''
  if (camRef.value) camRef.value.style.transform = ''
  if (spreadRef.value) {
    spreadRef.value.style.transform = ''
    spreadRef.value.style.opacity = ''
  }
}

/* Once the title has settled, the hero video fades up behind it and plays. */
let revealTimer = 0
const revealHeroVideo = (delay = 0) => {
  heroVideoPreload.value = 'auto'
  heroBuffered.value = true
  window.clearTimeout(revealTimer)
  revealTimer = window.setTimeout(() => {
    // When the video was already started (hidden) during the turn, don't
    // seek: a seek stalls a frame or two right as the title settles.
    playVideo(!videoWarm)
    isVideoRevealed.value = true
  }, delay)
}

/* Start decoding the hero video while it is still hidden behind the book,
 * so its first frames are ready and starting it costs nothing at the reveal. */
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

let skipping = false
let cleanUpTimer = 0
const finishIntro = () => {
  if (finished) return
  finished = true
  showSpreadStatic()
  revealHeroVideo(skipping ? 0 : 450)
  if (rafId) window.cancelAnimationFrame(rafId)
  rafId = 0
  removeListeners?.()
  removeListeners = null
  // The heavy clean-up (freeing the GPU, starting smooth scroll, measuring
  // every scroll animation on the page) waits until the title has settled
  // and the video has faded up, so none of it lands on a visible frame.
  const cleanUp = () => {
    disposeScene()
    unlockScroll()
    ;(nuxtApp.$ScrollTrigger as { refresh?: () => void } | undefined)?.refresh?.()
  }
  if (skipping) {
    cleanUp()
    return
  }
  cleanUpTimer = window.setTimeout(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback
    if (idle) idle(cleanUp, { timeout: 600 })
    else cleanUp()
  }, 1900)
}

const skipIntro = () => {
  skipping = true
  introTl?.kill()
  introTl = null
  finishIntro()
}

/* CSS matrices matching three's CSS3DRenderer conventions. */
const eps = (v: number) => (Math.abs(v) < 1e-10 ? 0 : v)
const cameraCss = (m: THREEType.Matrix4) => {
  const e = m.elements
  return `matrix3d(${eps(e[0]!)},${eps(-e[1]!)},${eps(e[2]!)},${eps(e[3]!)},${eps(e[4]!)},${eps(-e[5]!)},${eps(e[6]!)},${eps(e[7]!)},${eps(e[8]!)},${eps(-e[9]!)},${eps(e[10]!)},${eps(e[11]!)},${eps(e[12]!)},${eps(-e[13]!)},${eps(e[14]!)},${eps(e[15]!)})`
}
const objectCss = (m: THREEType.Matrix4) => {
  const e = m.elements
  return `matrix3d(${eps(e[0]!)},${eps(e[1]!)},${eps(e[2]!)},${eps(e[3]!)},${eps(-e[4]!)},${eps(-e[5]!)},${eps(-e[6]!)},${eps(-e[7]!)},${eps(e[8]!)},${eps(e[9]!)},${eps(e[10]!)},${eps(e[11]!)},${eps(e[12]!)},${eps(e[13]!)},${eps(e[14]!)},${eps(e[15]!)})`
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

onMounted(async () => {
  if (!import.meta.client) return
  setTheme('light')
  isMobileViewport.value = window.innerWidth < 1024
  heroTierReady.value = true
  if (videoRef.value) registerVideo(videoRef.value, 'ambient')

  const gsap = nuxtApp.$gsap as typeof gsapType | undefined
  const canvas = canvasRef.value
  const sticky = stickyRef.value

  if (reducedMotion.value || bookIntroPlayed.value || !canvas || !gsap || !sticky) {
    bookIntroPlayed.value = true
    finished = true
    showSpreadStatic()
    revealHeroVideo()
    return
  }
  bookIntroPlayed.value = true

  // Apply tiny pre-rendered canvas grain tile via CSS var to avoid SVG feTurbulence filter cost
  try {
    sticky.style.setProperty('--intro-grain-url', `url(${getGrain().toDataURL()})`)
  } catch {
    // ignore canvas taint/error
  }

  isIntroPlaying.value = true
  lockScroll()

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return skipIntro()
    // The page is held still while the intro plays.
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) e.preventDefault()
  }
  const onWheel = (e: WheelEvent) => e.preventDefault()
  const onTouchStart = () => {}
  const onTouchMove = (e: TouchEvent) => e.preventDefault()
  window.addEventListener('keydown', onKey)
  window.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchmove', onTouchMove, { passive: false })

  // Choreography state (shared between GSAP timeline and async Three.js scene)
  const S = {
    appear: 0,
    open: 0,
    push: 0,
    turn: 0,
    dom: 0,
    flips: new Array<number>(TOTAL_PAGES).fill(0),
  }

  let applyScene: (() => void) | null = null
  let sceneReady = false
  let waitingForScene = false
  let removeSceneResize: (() => void) | null = null

  removeListeners = () => {
    removeSceneResize?.()
    removeSceneResize = null
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
  }

  // ── Timeline (starts immediately so torn-manga pieces paint on frame 1) ──
  const tl = gsap.timeline({
    paused: true,
    onUpdate: () => {
      applyScene?.()
    },
    onComplete: finishIntro,
  })
  // Play at 1.35x so the torn-paper attach (~1.1s) and book sequence (~3.9s) are both clearly visible.
  tl.timeScale(1.35)
  introTl = tl

  // 00 · torn manga pieces fly in and attach together first
  for (let i = 0; i < MANGA_PIECES.length; i++) {
    const pieceEl = mangaPieceRefs.value[i]
    const spec = MANGA_PIECES[i]
    if (!pieceEl || !spec) continue
    tl.fromTo(
      pieceEl,
      {
        x: spec.fromX,
        y: spec.fromY,
        rotation: spec.fromRot,
        opacity: 0,
        scale: 1.1,
      },
      {
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        scale: 1,
        duration: 0.85,
        ease: 'power3.out',
      },
      i * 0.14,
    )
  }

  // 01 · once the background is connected, the closed book rises onto it
  const bookAt = 1.45
  tl.call(() => {
    if (!sceneReady && !finished && !skipping) {
      waitingForScene = true
      tl.pause()
    }
  }, undefined, bookAt - 0.02)
  tl.to(S, { appear: 1, duration: 0.85, ease: 'power3.out' }, bookAt)

  // The cover swings open while the book is still rising (no waiting on the
  // closed book)…
  tl.call(() => { stageIndex.value = 2 }, undefined, bookAt + 0.45)
  tl.to(S, { open: 1, duration: 0.85, ease: 'power3.inOut' }, bookAt + 0.45)

  // …and the pages start to riffle as the cover settles.
  const pagesAt = bookAt + 1.2
  const flipStart = pagesAt
  for (let i = 0; i < PAGE_COUNT; i++) {
    const n = i / (PAGE_COUNT - 1)
    // A quick thumb-riffle: pages snap over one after another.
    const at = flipStart + 0.95 * Math.pow(n, 1.2)
    tl.to(S.flips, { [i]: 1, duration: i === PAGE_COUNT - 1 ? 0.65 : 0.5, ease: 'power2.inOut' }, at)
  }
  const flipsEnd = flipStart + 0.95 + 0.65

  tl.call(() => { stageIndex.value = 3 }, undefined, flipsEnd - 0.35)
  // (Phones only: pull back to fit the whole logo before the last page lands.)
  tl.to(S, { push: 1, duration: 1.15, ease: 'sine.inOut' }, flipsEnd - 1.0)

  // 04 · the book turns and dives in to the full-screen video
  // The printed page turns over: its back holds the hero video.
  // A brief beat to take in the logo, then the page turns.
  const reelAt = flipsEnd + 0.55
  tl.call(() => { stageIndex.value = 4 }, undefined, reelAt)
  tl.to(S.flips, { [REEL_PAGE]: 1, duration: 0.6, ease: 'power2.inOut' }, reelAt)

  // The book turns and zooms into the video page; the real video takes over.
  const turnAt = reelAt + 0.62
  tl.call(warmHeroVideo, undefined, turnAt)
  tl.to(S, { turn: 1, duration: 1.65, ease: 'power3.inOut' }, turnAt)
  // Hand over once the camera is completely still: page and heading match,
  // so a short dissolve is invisible.
  tl.to(S, { dom: 1, duration: 0.2, ease: 'none' }, turnAt + 1.7)

  // Start the torn-manga attach animation immediately on the next frame
  requestAnimationFrame(() => {
    if (!finished && !skipping) {
      lockScroll()
      tl.play()
    }
  })

  // ── Async Three.js setup (deferred past initial LCP paint & chunked across frames) ──
  const yieldFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  await new Promise<void>((resolve) => {
    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    }
    const baseImg = mangaBaseImgRef.value
    if (baseImg && !baseImg.complete) {
      baseImg.addEventListener('load', done, { once: true })
      baseImg.addEventListener('error', done, { once: true })
      setTimeout(done, 450)
    } else {
      setTimeout(done, 250)
    }
  })
  if (finished || skipping) return

  const [THREE] = await Promise.all([
    import('~/utils/three-book'),
    Promise.race([
      Promise.all([
        document.fonts.load(`900 200px "Inter Variable"`),
        document.fonts.load(`700 40px "Inter Variable"`),
        loadPrintLogo(),
      ]),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ]).catch(() => {}),
  ])
  if (finished || skipping) return
  await yieldFrame()
  if (finished || skipping) return

  const isSmall = window.matchMedia('(max-width: 767px)').matches
  /*
   * Picture quality is never reduced: every desktop renders at the screen's
   * own pixel ratio (up to 1.25) with MSAA and real-time soft shadows. Phones
   * keep their lighter shadow path but now render sharp (MSAA, up to 2x
   * instead of the old 0.85x upscale). The cost is held down by rendering only while the
   * timeline moves and freeing the GPU as soon as the intro ends.
   */
  const shadowsOn = !isSmall

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      stencil: false,
      powerPreference: 'high-performance',
    })
    renderer.setClearColor(0x000000, 0)
  } catch {
    finished = true
    tl.kill()
    introTl = null
    showSpreadStatic()
    revealHeroVideo()
    unlockScroll()
    return
  }
  await yieldFrame()
  if (finished || skipping) return

  let W = sticky.clientWidth
  let H = sticky.clientHeight

  const deviceDpr = window.devicePixelRatio || 1
  // Phones: the book occupies a small area, so rendering at the screen's own
  // density (up to 2x) is affordable and keeps page text sharp on 3x displays.
  const pixelRatio = isSmall ? Math.min(deviceDpr, 2) : Math.min(deviceDpr, 1.25)
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(W, H, false)
  renderer.shadowMap.enabled = shadowsOn
  if (shadowsOn) {
    renderer.shadowMap.type = THREE.PCFShadowMap
  }
  renderer.toneMapping = THREE.NoToneMapping

  scene = new THREE.Scene()

  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.25, 80)
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2))

  // Lighting: warm key from top-left, cool fill, ambient lift for the paper.
  const ambient = new THREE.AmbientLight(0xffffff, 0.95)
  scene.add(ambient)
  const key = new THREE.DirectionalLight(0xfff1e0, 1.4)
  key.position.set(-2.8, 3.6, 6)
  if (shadowsOn) {
    key.castShadow = true
    key.shadow.mapSize.setScalar(384)
    key.shadow.camera.left = -3.2
    key.shadow.camera.right = 3.2
    key.shadow.camera.top = 3.2
    key.shadow.camera.bottom = -3.2
    key.shadow.radius = 2
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.02
  }
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xdbe4f5, 0.35)
  fill.position.set(4, -2, 4)
  scene.add(fill)

  let table: THREEType.Mesh | null = null
  if (shadowsOn) {
    table = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.5 }))
    table.position.z = -COVER_T - 0.002
    table.receiveShadow = true
    scene.add(table)
  } else {
    // Lightweight baked radial shadow under the book on phones / LOW tier (no second shadow render pass)
    const shCanvas = document.createElement('canvas')
    shCanvas.width = shCanvas.height = 128
    const sctx = shCanvas.getContext('2d')!
    const grad = sctx.createRadialGradient(64, 64, 12, 64, 64, 62)
    grad.addColorStop(0, 'rgba(0,0,0,0.48)')
    grad.addColorStop(0.65, 'rgba(0,0,0,0.18)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    sctx.fillStyle = grad
    sctx.fillRect(0, 0, 128, 128)
    const shTex = new THREE.CanvasTexture(shCanvas)
    const shPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 4.8),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }),
    )
    shPlane.position.set(0.3, -0.05, -COVER_T - 0.002)
    scene.add(shPlane)
  }

  // Textures are painted at the size they are seen. The open book spans about
  // min(viewport height, 2/3 of its width); a page texture smaller than that
  // is stretched by the GPU and reads soft (the old fixed 512x682 was ~1.6x
  // upscaled on a 1080p screen). Capped to keep GPU memory sane.
  const texDpr = Math.min(deviceDpr, isSmall ? 3 : 2)
  // The book is tilted for most of the intro: anisotropic filtering keeps the
  // printed pages sharp at grazing angles instead of smearing them.
  const maxAniso = Math.min(isSmall ? 4 : 8, renderer.capabilities.getMaxAnisotropy())
  const maxTexH = Math.min(
    renderer.capabilities.maxTextureSize,
    isSmall ? 1024 : renderTier.value === 'high' ? 2048 : 1536,
  )
  const pageTexH = Math.min(
    maxTexH,
    Math.max(isSmall ? 340 : 682, Math.ceil((Math.min(H, W * 0.667) * 1.05 * texDpr) / 32) * 32),
  )
  const flipRes = [Math.round(pageTexH * 0.75), pageTexH]
  const makeTex = (draw: Design, w: number, h: number, mirror = false) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    draw(c.getContext('2d')!, w, h, w / 100)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = maxAniso
    if (mirror) {
      tex.repeat.x = -1
      tex.offset.x = 1
    }
    return tex
  }

  // The final spread: the logo already printed across both pages.
  // The printed spread is the one the camera dives into: give it 1.5x headroom.
  const printH = Math.min(renderer.capabilities.maxTextureSize, Math.max(isSmall ? 512 : 1280, Math.ceil(pageTexH * 1.5)))
  const printRes = [Math.round(printH * 0.75), printH]
  const paintPrint = (side: Side) => {
    const c = Object.assign(document.createElement('canvas'), { width: printRes[0], height: printRes[1] })
    drawPrintPage(c.getContext('2d')!, c.width, c.height, side)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = maxAniso
    if (side === 'left') {
      tex.repeat.x = -1
      tex.offset.x = 1
    }
    return tex
  }
  const printLeft = paintPrint('left')
  await yieldFrame()
  if (finished || skipping || !renderer || !scene) return
  const printTex = { left: printLeft, right: paintPrint('right') }
  await yieldFrame()
  if (finished || skipping || !renderer || !scene) return

  // Materials (MeshPhongMaterial for hardcover satin sheen, MeshLambertMaterial for matte paper pages)
  const RED_BOARD = new THREE.Color('#e0a816')
  const NIGHT = new THREE.Color('#0b0b0b')
  const redBoard = new THREE.MeshPhongMaterial({ color: RED_BOARD.clone(), shininess: 28, specular: 0x3a2c0c })
  const edgeCanvas = document.createElement('canvas')
  edgeCanvas.width = 8
  edgeCanvas.height = 128
  {
    const g = edgeCanvas.getContext('2d')!
    for (let i = 0; i < 128; i++) {
      g.fillStyle = i % 2 ? '#d8d1c3' : '#e9e3d6'
      g.fillRect(0, i, 8, 1)
    }
  }
  const edgeTex = new THREE.CanvasTexture(edgeCanvas)
  edgeTex.colorSpace = THREE.SRGBColorSpace
  const paperEdge = new THREE.MeshLambertMaterial({ map: edgeTex })
  const paperTop = new THREE.MeshLambertMaterial({ color: PAPER })
  const blockMats = [paperEdge, paperEdge, paperEdge, paperEdge, paperTop, paperTop]

  // Book: spine runs along local Y at x = 0, pages face +Z.
  const book = new THREE.Group()
  scene.add(book)

  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(COVER_W, COVER_H, COVER_T), redBoard)
  backBoard.position.set(COVER_W / 2, 0, -COVER_T / 2)
  backBoard.castShadow = true
  backBoard.receiveShadow = false
  book.add(backBoard)

  const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(PAGE_W, PAGE_H, BLOCK_R), blockMats)
  rightBlock.position.set(PAGE_W / 2 + 0.01, 0, BLOCK_R / 2)
  rightBlock.castShadow = false
  rightBlock.receiveShadow = true
  book.add(rightBlock)

  const rightBase = new THREE.Mesh(
    new THREE.PlaneGeometry(PAGE_W, PAGE_H),
    new THREE.MeshLambertMaterial({
      map: makeTex(designNowPlaying, flipRes[0]!, flipRes[1]!),
    }),
  )
  rightBase.position.set(PAGE_W / 2 + 0.01, 0, BLOCK_R + 0.0008)
  rightBase.receiveShadow = true
  book.add(rightBase)

  const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(PAGE_W, PAGE_H, BLOCK_L), blockMats)
  leftBlock.position.set(-PAGE_W / 2 - 0.01, 0, BLOCK_L / 2)
  leftBlock.receiveShadow = true
  leftBlock.visible = false
  book.add(leftBlock)

  const rightTop = BLOCK_R + 0.002 + TOTAL_PAGES * PAGE_DZ
  const closedTop = rightTop + 0.002

  // Front cover hinges at the spine; flipping it π puts it under the left block.
  const coverPivot = new THREE.Group()
  coverPivot.position.set(0, 0, closedTop / 2)
  book.add(coverPivot)
  const endpaperMat = new THREE.MeshLambertMaterial({ map: makeTex(designEndpaper, flipRes[0]!, flipRes[1]!, true) })
  const coverRes = [Math.round(Math.max(pageTexH, isSmall ? 512 : 1020) * 0.753), Math.max(pageTexH, isSmall ? 512 : 1020)]
  const coverMesh = new THREE.Mesh(new THREE.BoxGeometry(COVER_W, COVER_H, COVER_T), [
    redBoard,
    redBoard,
    redBoard,
    redBoard,
    new THREE.MeshPhongMaterial({ map: makeTex(designCover, coverRes[0]!, coverRes[1]!), shininess: 32, specular: 0x3a2c0c }),
    endpaperMat,
  ])
  coverMesh.position.set(COVER_W / 2, 0, closedTop / 2 + COVER_T / 2)
  coverMesh.castShadow = true
  coverPivot.add(coverMesh)

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, COVER_H, closedTop + COVER_T * 2), redBoard)
  spine.position.set(-0.015, 0, closedTop / 2)
  book.add(spine)

  await yieldFrame()
  if (finished || skipping || !renderer || !scene) return

  // Back of the last page. Sized from the screen at draw time so the text is
  // at least as sharp as the real heading when the camera lands on it.
  const reelCanvas = document.createElement('canvas')
  const reelTex = new THREE.CanvasTexture(reelCanvas)
  reelTex.colorSpace = THREE.SRGBColorSpace
  reelTex.generateMipmaps = !isSmall
  reelTex.minFilter = isSmall ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter
  reelTex.magFilter = THREE.LinearFilter
  reelTex.anisotropy = maxAniso
  reelTex.repeat.x = -1
  reelTex.offset.x = 1
  const PAGE_SPAN = PAGE_W + 0.01
  let reelKey = ''
  const measureTitle = () => {
    const src = titleRef.value
    if (!src) return null
    const box = document.createElement('div')
    Object.assign(box.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: `${W}px`,
      height: `${H}px`,
      visibility: 'hidden',
      pointerEvents: 'none',
      zIndex: '-1',
    })
    const h1 = src.cloneNode(true) as HTMLElement
    h1.removeAttribute('style')
    h1.style.transform = 'translate(-50%, -50%)'
    box.appendChild(h1)
    document.body.appendChild(box)
    const cs = getComputedStyle(h1)
    const hr = h1.getBoundingClientRect()
    const textNode = Array.from(h1.childNodes).find((n) => n.nodeType === 3 && n.textContent!.trim())
    const sup = h1.querySelector('sup')
    const range = document.createRange()
    let text: DOMRect | null = null
    let supRect: DOMRect | null = null
    if (textNode) {
      range.selectNodeContents(textNode)
      text = range.getClientRects()[0] ?? range.getBoundingClientRect()
    }
    let supSize = 0
    let supWeight = '700'
    if (sup && sup.firstChild) {
      range.selectNodeContents(sup.firstChild)
      supRect = range.getBoundingClientRect()
      const ss = getComputedStyle(sup)
      supSize = parseFloat(ss.fontSize)
      supWeight = ss.fontWeight
    }
    const out = {
      size: parseFloat(cs.fontSize),
      weight: cs.fontWeight,
      family: cs.fontFamily,
      spacing: parseFloat(cs.letterSpacing) || 0,
      color: cs.color,
      originY: hr.top + hr.height / 2,
      text,
      supRect,
      supSize,
      supWeight,
    }
    box.remove()
    return out
  }

  let fontsLoadedAtDraw = false
  const drawReelPage = (V: number) => {
    const key = `${W}x${H}`
    if (key === reelKey) return
    reelKey = key
    fontsLoadedAtDraw = document.fonts?.status === 'loaded'
    const m = measureTitle()
    // Lands full-screen at the end of the dive: paint it at the screen's pixel density.
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const pxPerWorld = (H / V) * dpr
    const maxReelW = isSmall ? 2048 : 4096
    const cw = Math.min(renderer!.capabilities.maxTextureSize, maxReelW, Math.ceil(PAGE_SPAN * pxPerWorld))
    const ch = Math.round((cw * PAGE_H) / PAGE_SPAN)
    if (reelCanvas.width !== cw || reelCanvas.height !== ch) {
      reelCanvas.width = cw
      reelCanvas.height = ch
      reelTex.dispose()
    }
    const ctx = reelCanvas.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#0b0b0b'
    ctx.fillRect(0, 0, cw, ch)
    if (m && m.text) {
      const k = ((V / H) * cw) / PAGE_SPAN
      ctx.translate(cw / 2, ch / 2)
      ctx.rotate(-Math.PI / 2)
      ctx.scale(k, k)
      ctx.translate(-W / 2, -H / 2)
      ctx.translate(0, m.originY)
      ctx.scale(1, 1.06)
      ctx.translate(0, -m.originY)
      const c2 = ctx as CanvasRenderingContext2D & { letterSpacing?: string }
      ctx.fillStyle = m.color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.font = `${m.weight} ${m.size}px ${m.family}`
      c2.letterSpacing = `${m.spacing}px`
      const fm = ctx.measureText('BOREDLAB')
      const asc = fm.actualBoundingBoxAscent || m.size * 0.72
      const desc = fm.actualBoundingBoxDescent || 0
      const baselineY = m.originY + (asc - desc) / 2
      ctx.save()
      {
        ctx.shadowColor = 'rgba(0,0,0,0.25)'
        ctx.shadowBlur = 0.18 * m.size * k
        ctx.shadowOffsetY = 0.04 * m.size * k * 1.06
      }
      ctx.fillText('BOREDLAB', W / 2, baselineY)
      ctx.restore()
      if (m.supRect && m.supSize) {
        ctx.font = `${m.supWeight} ${m.supSize}px ${m.family}`
        c2.letterSpacing = '0px'
        const sm = ctx.measureText('®')
        ctx.fillText('®', m.supRect.left, m.supRect.top + sm.fontBoundingBoxAscent)
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    reelTex.needsUpdate = true
  }

  // Flipping pages (yield per page on mobile, every 2 on desktop to keep TBT low)
  const SEG_X = isSmall ? 8 : 12
  const SEG_Y = 1
  interface Page {
    hinge: THREEType.Group
    geo: THREEType.PlaneGeometry
    base: Float32Array
    zRight: number
    zLeft: number
    last: number
  }
  const pages: Page[] = []
  let reelMat: THREEType.MeshLambertMaterial | null = null
  for (let i = 0; i < TOTAL_PAGES; i++) {
    const geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, SEG_X, SEG_Y)
    geo.translate(PAGE_W / 2 + 0.01, 0, 0)
    const base = Float32Array.from(geo.attributes.position!.array as Float32Array)
    const frontMat = new THREE.MeshLambertMaterial({
      map: i === REEL_PAGE ? printTex.right : makeTex(FRONTS[i]!, flipRes[0]!, flipRes[1]!),
    })
    const front = new THREE.Mesh(geo, frontMat)
    const backMap =
      i === REEL_PAGE
        ? reelTex
        : i < BACKS.length
          ? makeTex(BACKS[i]!, flipRes[0]!, flipRes[1]!, true)
          : printTex.left
    let backMat: THREEType.Material
    if (i === REEL_PAGE) {
      const m = new THREE.MeshLambertMaterial({
        map: backMap,
        emissive: 0xffffff,
        emissiveMap: reelTex,
        emissiveIntensity: 0,
        side: THREE.BackSide,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
      reelMat = m
      backMat = m
    } else {
      backMat = new THREE.MeshLambertMaterial({ map: backMap, side: THREE.BackSide })
    }
    const back = new THREE.Mesh(geo, backMat)
    if (i === REEL_PAGE) back.renderOrder = 10
    front.castShadow = false
    front.receiveShadow = true
    back.receiveShadow = true
    const hinge = new THREE.Group()
    hinge.add(front, back)
    book.add(hinge)
    pages.push({
      hinge,
      geo,
      base,
      zRight: BLOCK_R + 0.002 + (TOTAL_PAGES - 1 - i) * PAGE_DZ,
      zLeft: BLOCK_L + 0.002 + i * PAGE_DZ + (i === REEL_PAGE ? 0.008 : 0),
      last: -1,
    })

    if (isSmall || i % 2 === 1) {
      await yieldFrame()
      if (finished || skipping || !renderer || !scene) return
    }
  }

  /* Bends a page into a curl. f = 0 flat on the right, f = 1 flat on the left. */
  const shapePage = (p: Page, f: number) => {
    if (Math.abs(f - p.last) < 0.0004) return
    p.last = f
    p.hinge.position.z = lerp(p.zRight, p.zLeft, f)
    const pos = p.geo.attributes.position as THREEType.BufferAttribute
    const arr = pos.array as Float32Array
    const lagBase = 0.95 * Math.sin(Math.PI * f)
    const ds = (PAGE_W + 0.01) / SEG_X
    for (let r = 0; r <= SEG_Y; r++) {
      const rowStart = r * (SEG_X + 1)
      const yNorm = 1 - r / SEG_Y
      const lag = lagBase * (0.8 + 0.4 * yNorm)
      let x = 0
      let z = 0
      for (let c = 0; c <= SEG_X; c++) {
        const idx = (rowStart + c) * 3
        if (c > 0) {
          const uMid = (c - 0.5) / SEG_X
          const a = Math.min(Math.PI, Math.max(0, Math.PI * f - lag * uMid + 0.18 * lag * uMid * uMid))
          x += Math.cos(a) * ds
          z += Math.sin(a) * ds
        }
        arr[idx] = x
        arr[idx + 1] = p.base[idx + 1]!
        arr[idx + 2] = z
      }
    }
    pos.needsUpdate = true
    p.geo.computeVertexNormals()
  }

  const anchor = new THREE.Object3D()
  book.add(anchor)
  const ANCHOR_Z = pages[REEL_PAGE]!.zLeft

  const clockStart = performance.now()
  const fitDistance = (w: number, h: number, aspect: number) =>
    Math.max(h / 2, w / 2 / aspect) / tanHalf
  const PAGE_CENTER_Y = (PAGE_W + 0.01) / 2
  const finalFrame = (aspect: number) => {
    const V = Math.min((PAGE_H * 0.98) / aspect, PAGE_W * 0.98)
    return { V, x: 0, y: PAGE_CENTER_Y, z: ANCHOR_Z + V / 2 / tanHalf }
  }

  let lastClear = ''
  let lastMangaOp = ''
  let lastGrainOp = ''
  let lastHudOp = ''
  let lastTc = ''

  const apply = () => {
    if (!renderer || !scene || finished) return
    const a = S.appear
    const tr = S.turn

    if (hudRef.value) {
      const hOp = String(Math.max(0, Math.min(a * 1.4, 1 - tr * 1.6)))
      if (hOp !== lastHudOp) {
        lastHudOp = hOp
        hudRef.value.style.opacity = hOp
      }
    }
    if (timecodeRef.value) {
      const frames = Math.floor(((performance.now() - clockStart) / 1000) * 24)
      const ss = Math.floor(frames / 24)
      const tc = `TC 00:00:${String(ss).padStart(2, '0')}:${String(frames % 24).padStart(2, '0')}`
      if (tc !== lastTc) {
        lastTc = tc
        timecodeRef.value.textContent = tc
      }
    }

    // Book stays hidden while the torn manga background finishes attaching; skip WebGL render.
    if (a <= 0.002) {
      book.visible = false
      return
    }

    const aspect = W / H
    const o = S.open

    book.visible = true
    book.position.y = lerp(-0.55, 0, a)
    book.rotation.x = lerp(lerp(lerp(-0.62, -0.24, a), -0.035, o), 0, tr)
    book.rotation.y = lerp(lerp(0.55, 0.14, a), 0, o)
    book.rotation.z = lerp(lerp(-0.12, 0.03, a), 0, o) - (Math.PI / 2) * tr

    coverPivot.rotation.y = -Math.PI * o
    leftBlock.visible = S.flips[0]! > 0.5 && tr < 0.05
    spine.scale.z = Math.max(0.02, 1 - o)
    let topRightIdx = -1
    let topLeftIdx = -1
    for (let i = 0; i < TOTAL_PAGES; i++) {
      const f = S.flips[i]!
      if (topRightIdx === -1 && f < 0.999) topRightIdx = i
      if (f > 0.001) topLeftIdx = i
    }
    for (let i = 0; i < TOTAL_PAGES; i++) {
      const f = S.flips[i]!
      const isVisible =
        tr >= 0.05
          ? i === REEL_PAGE
          : (f > 0.001 && f < 0.999) || i === topRightIdx || i === topLeftIdx
      pages[i]!.hinge.visible = isVisible
      if (isVisible) shapePage(pages[i]!, f)
    }

    const closedD = fitDistance(COVER_W * 1.75, COVER_H * 1.38, aspect) * lerp(aspect >= 1 ? 1.35 : 1.15, 1, a)
    const bookFrame = Math.max(
      (COVER_W * 2 * 1.04) / 2 / aspect / tanHalf,
      (COVER_H * 1.06) / 2 / tanHalf,
    )
    const openD = bookFrame
    const printD = bookFrame
    let cx = lerp(COVER_W / 2, 0, o)
    let cy = 0
    let cz = lerp(lerp(closedD, openD, o), printD, S.push) + closedTop
    const fin = finalFrame(aspect)
    cx = lerp(cx, fin.x, tr)
    cy = lerp(cy, fin.y, tr)
    cz = lerp(cz, fin.z, tr) + (aspect >= 1 ? Math.sin(Math.PI * tr) * 0.45 : 0)
    const t = (performance.now() - clockStart) / 1000
    const drift = Math.max(0, 1 - tr * 1.25) * a
    camera.position.set(
      cx + Math.sin(t * 0.55) * 0.018 * drift,
      cy + Math.sin(t * 0.43 + 1.3) * 0.014 * drift,
      cz,
    )
    camera.rotation.set(
      Math.sin(t * 0.37 + 0.6) * 0.0035 * drift,
      Math.sin(t * 0.31 + 2.1) * 0.0045 * drift,
      Math.sin(t * 0.27) * 0.002 * drift,
    )

    ambient.intensity = lerp(0.15, 0.95, a)
    key.intensity = lerp(0.5, 1.4, a)

    anchor.position.set(-PAGE_CENTER_Y, 0, ANCHOR_Z)
    anchor.rotation.set(0, 0, Math.PI / 2)
    anchor.scale.setScalar(fin.V / H)

    if (S.flips[REEL_PAGE]! > 0.001) drawReelPage(fin.V)
    if (reelMat) {
      const land = Math.min(1, Math.max(0, (tr - 0.55) / 0.4))
      const e = land * land * (3 - 2 * land)
      reelMat.color.setScalar(1 - e)
      reelMat.emissiveIntensity = e
    }
    {
      const k = Math.min(1, Math.max(0, (tr - 0.05) / 0.5))
      const sink = k * k * (3 - 2 * k)
      redBoard.color.lerpColors(RED_BOARD, NIGHT, sink)
      endpaperMat.color.setScalar(1 - 0.94 * sink)
    }
    if (table) table.visible = tr < 0.35
    if (shadowsOn) {
      renderer.shadowMap.autoUpdate = a > 0.002 && o < 0.98
    }
    renderer.render(scene, camera)

    if (S.dom > 0.001 && viewRef.value && camRef.value && spreadRef.value) {
      const fovPx = camera.projectionMatrix.elements[5]! * (H / 2)
      viewRef.value.style.perspective = `${fovPx}px`
      camRef.value.style.transform = `translateZ(${fovPx}px)${cameraCss(camera.matrixWorldInverse)}translate(${W / 2}px,${H / 2}px)`
      spreadRef.value.style.transform = `translate(-50%,-50%)${objectCss(anchor.matrixWorld)}`
      spreadRef.value.style.opacity = String(S.dom)
    }

    const clear = String(Math.max(0, 1 - tr * 1.15))
    const mOp = String(Math.max(0, 1 - tr * 1.35))
    const gOp = String(0.12 * Math.max(0, 1 - tr * 1.15))
    if (mangaBgRef.value && mOp !== lastMangaOp) {
      lastMangaOp = mOp
      mangaBgRef.value.style.opacity = mOp
    }
    if (vignetteRef.value && clear !== lastClear) {
      lastClear = clear
      vignetteRef.value.style.opacity = clear
    }
    if (grainRef.value && gOp !== lastGrainOp) {
      lastGrainOp = gOp
      grainRef.value.style.opacity = gOp
    }
  }

  const onResize = () => {
    if (!renderer) return
    W = sticky.clientWidth
    H = sticky.clientHeight
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    renderer.setSize(W, H, false)
  }
  window.addEventListener('resize', onResize, { passive: true })
  removeSceneResize = () => window.removeEventListener('resize', onResize)

  document.fonts?.ready.then(() => {
    if (!fontsLoadedAtDraw && !finished && renderer) {
      reelKey = ''
      drawReelPage(finalFrame(W / H).V)
    }
  })

  await yieldFrame()
  if (finished || skipping || !renderer || !scene) return
  drawReelPage(finalFrame(W / H).V)
  await yieldFrame()
  if (finished || skipping || !renderer || !scene) return

  renderer.compile(scene, camera)
  await yieldFrame()
  if (finished || skipping || !renderer || !scene) return

  const textures = new Set<THREEType.Texture>()
  scene.traverse((o) => {
    const mats = (o as THREEType.Mesh).material
    for (const m of Array.isArray(mats) ? mats : mats ? [mats] : []) {
      for (const texKey of ['map', 'emissiveMap'] as const) {
        const tex = (m as THREEType.MeshLambertMaterial)[texKey]
        if (tex) textures.add(tex)
      }
    }
  })
  const texList = Array.from(textures)
  for (let i = 0; i < texList.length; i++) {
    renderer.initTexture(texList[i]!)
    if (i % 4 === 3) {
      await yieldFrame()
      if (finished || skipping || !renderer || !scene) return
    }
  }

  await yieldFrame()
  if (finished || skipping || !renderer || !scene) return
  applyScene = apply
  sceneReady = true
  apply()
  if (waitingForScene && !finished && !skipping) {
    waitingForScene = false
    tl.play()
  }
})

// Scroll-synchronized exit to the rest of the home page (reverses on scroll up)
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
            isBookActive.value = false
            videoRef.value?.pause()
          },
          onEnterBack: () => {
            isBookActive.value = true
            if (!isVideoPaused.value) videoRef.value?.play().catch(() => {})
          },
        },
      })
      .to(
        stickyRef.value,
        {
          // Like a work card: the video sheet tilts up-left and away while
          // the Highlights sheet slides over it.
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

    // Header text turns dark once the white Highlights sheet slides under it.
    ScrollTrigger.create({
      trigger: sectionRef.value,
      start: 'top top',
      end: 'bottom bottom+=48',
      onLeave: () => setTheme('dark'),
      onEnterBack: () => setTheme('light'),
    })

    ScrollTrigger.refresh()
  },
  { scope: sectionRef },
)

onBeforeUnmount(() => {
  if (videoRef.value) unregisterVideo(videoRef.value)
})

onUnmounted(() => {
  window.clearTimeout(cleanUpTimer)
  window.clearTimeout(revealTimer)
  finished = true
  introTl?.kill()
  introTl = null
  removeListeners?.()
  removeListeners = null
  disposeScene()
  unlockScroll()
})
</script>

<template>
  <section
    ref="sectionRef"
    class="book-intro"
    :class="{ 'book-intro--inactive': !isBookActive, 'book-intro--playing': isIntroPlaying }"
    aria-label="BoredLab Editorial Book Introduction"
  >
    <div ref="stickyRef" class="book-intro__sticky">
      <!-- Crisp manga panel collage background behind the 3D book (SSR-visible base + torn-paper attach) -->
      <div
        ref="mangaBgRef"
        class="book-intro__manga-bg"
        :class="{ 'book-intro__manga-bg--hidden': isSpreadVisible }"
        aria-hidden="true"
      >
        <div class="book-intro__manga-base">
          <picture class="book-intro__manga-picture">
            <img
              ref="mangaBaseImgRef"
              :src="mangaBgSrc"
              width="1344"
              height="756"
              alt=""
              class="book-intro__manga-img book-intro__manga-img--base"
              fetchpriority="high"
              decoding="sync"
            />
          </picture>
          <div class="book-intro__manga-base-dim" />
        </div>
        <div
          v-for="(piece, idx) in MANGA_PIECES"
          :key="idx"
          :ref="(el) => { if (el) mangaPieceRefs[idx] = el as HTMLElement }"
          class="book-intro__manga-piece"
          :style="{ clipPath: piece.clip }"
        >
          <div class="book-intro__manga-shard-bg" />
        </div>
        <div class="book-intro__manga-scrim" />
      </div>

      <!-- 3D book (stages 01–04) -->
      <canvas
        ref="canvasRef"
        class="book-intro__canvas"
        :class="{ 'book-intro__canvas--hidden': isSpreadVisible }"
        aria-hidden="true"
      />
      <div
        ref="grainRef"
        class="book-intro__filmgrain"
        :class="{ 'book-intro__vignette--hidden': isSpreadVisible }"
        aria-hidden="true"
      />
      <div
        ref="vignetteRef"
        class="book-intro__vignette"
        :class="{ 'book-intro__vignette--hidden': isSpreadVisible }"
        aria-hidden="true"
      />

      <!-- Final open spread. During the intro this layer is glued to the 3D
           book with CSS transforms; afterwards it is plain, full-screen DOM. -->
      <div ref="viewRef" class="book-intro__view">
        <div ref="camRef" class="book-intro__cam">
          <div
            ref="spreadRef"
            class="open-book"
            :class="{
              'open-book--visible': isSpreadVisible,
              'open-book--animating': isIntroPlaying,
            }"
          >
            <div class="open-book__grain" aria-hidden="true" />

            <!-- FULL PAGE: hero video with BOREDLAB centred on it -->
            <div class="open-book__page open-book__page--upper">
              <div class="upper-frame" :class="{ 'upper-frame--live': isVideoRevealed }">
                <video
                  ref="videoRef"
                  :src="heroVideoSrc"
                  :poster="heroVideoPreload === 'auto' ? heroPosterSrc : undefined"
                  class="upper-frame__video"
                  :class="{ 'upper-frame__video--revealed': isVideoRevealed }"
                  loop
                  muted
                  playsinline
                  :preload="heroVideoPreload"
                  @timeupdate="onTimeUpdate"
                  @loadedmetadata="onLoadedMetadata"
                  @canplay="onHeroCanPlay"
                  @canplaythrough="onCanPlayThrough"
                  @error="onHeroError"
                />

                <div class="hero-title-shade" aria-hidden="true" />
                <h1
                  ref="titleRef"
                  class="hero-title"
                  :class="{ 'hero-title--liquid': isHeroLiquidReady }"
                  aria-label="BOREDLAB"
                >
                  BOREDLAB
                </h1>
                <ParticleWordmark
                  v-if="isSpreadVisible"
                  text="BOREDLAB"
                  color="#f4f1ea"
                  accent-color="#fec52d"
                  :evaporate="evaporateProgress"
                  @ready="isHeroLiquidReady = true"
                />

                <div class="upper-hud">
                  <div class="upper-hud__top">
                    <span aria-hidden="true" />
                    <span aria-hidden="true" />
                  </div>

                  <div class="upper-hud__crosshairs" aria-hidden="true">
                    <span class="crosshair">+</span>
                    <span class="crosshair">+</span>
                  </div>

                  <div class="upper-hud__bottom">
                    <span aria-hidden="true" />

                    <span class="ed-label hud-scroll" aria-hidden="true">SCROLL TO EXPLORE &darr;</span>

                    <span aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Cinematic HUD during the intro -->
      <div
        v-if="isIntroPlaying"
        ref="hudRef"
        class="book-intro__hud"
        aria-hidden="true"
      >
        <span class="ed-label book-intro__hud-tl">BOREDLAB&reg; — VOL. 01</span>
        <span class="ed-label book-intro__hud-tr">
          0{{ stageIndex }} / {{ STAGES[stageIndex] }}
        </span>
        <span ref="timecodeRef" class="ed-label book-intro__hud-bl">TC 00:00:00:00</span>
      </div>

      <button
        v-if="isIntroPlaying"
        type="button"
        class="book-intro__skip ed-label"
        aria-label="Skip book opening animation"
        @click="skipIntro"
      >
        SKIP &rarr;
      </button>
    </div>
  </section>
</template>

<style scoped>
/* Two screens tall: the video stays pinned for the first while the Highlights
   sheet (pulled up by -100vh) slides over it. */
.book-intro {
  height: 200vh;
  position: relative;
  z-index: 0;
}

/* Above the site header only while the book animation plays. */
.book-intro--playing {
  z-index: calc(var(--z-header) + 40);
}

.book-intro--inactive {
  pointer-events: none;
}

.book-intro__sticky {
  background-color: #0b0b0b;
  height: 100vh;
  left: 0;
  overflow: hidden;
  perspective: 1800px;
  position: sticky;
  top: 0;
  width: 100%;
}

.book-intro__manga-bg {
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  position: absolute;
  z-index: 0;
}

.book-intro__manga-bg--hidden {
  display: none;
}

.book-intro__manga-base {
  inset: 1px;
  position: absolute;
}

.book-intro__manga-picture {
  display: block;
  height: 100%;
  width: 100%;
}

.book-intro__manga-base-dim {
  background: rgba(11, 11, 11, 0.72);
  inset: 0;
  position: absolute;
}

.book-intro__manga-piece {
  inset: 0;
  opacity: 0;
  position: absolute;
  will-change: transform, opacity;
}

.book-intro__manga-img {
  display: block;
  height: 100%;
  object-fit: cover;
  opacity: 0.78;
  width: 100%;
}

.book-intro__manga-img--base {
  opacity: 1;
}

.book-intro__manga-shard-bg {
  background-image: url('/media/intro/manga-bg-dense.webp');
  background-position: center;
  background-size: cover;
  height: 100%;
  opacity: 0.78;
  width: 100%;
}


.book-intro__manga-scrim {
  background: radial-gradient(ellipse at 50% 50%, rgba(11, 11, 11, 0.22) 25%, rgba(11, 11, 11, 0.65) 100%);
  inset: 0;
  position: absolute;
}

.book-intro__canvas {
  display: block;
  height: 100%;
  inset: 0;
  position: absolute;
  width: 100%;
  z-index: 1;
}

.book-intro__canvas--hidden {
  opacity: 0;
  pointer-events: none;
  visibility: hidden;
}

.book-intro__vignette {
  background: radial-gradient(ellipse at 50% 48%, rgba(0, 0, 0, 0) 52%, rgba(0, 0, 0, 0.62) 100%);
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 2;
}

/* Subtle static film grain over the intro (pre-rendered canvas tile, zero SVG filter cost). */
.book-intro__filmgrain {
  background-image: var(--intro-grain-url, none);
  background-repeat: repeat;
  inset: 0;
  mix-blend-mode: overlay;
  opacity: 0.1;
  pointer-events: none;
  position: absolute;
  z-index: 2;
}

.book-intro__vignette--hidden {
  display: none;
}

/* 3D "viewport" for the DOM spread (perspective set from the WebGL camera). */
.book-intro__view {
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  position: absolute;
  z-index: 3;
}

.book-intro__cam {
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  transform-style: preserve-3d;
  width: 100%;
}

.book-intro__hud {
  color: rgba(236, 230, 218, 0.92);
  inset: 0;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.9);
  z-index: 4;
}

.book-intro__hud > span {
  position: absolute;
}

.book-intro__hud-tl {
  left: 1.8rem;
  top: 1.6rem;
}

.book-intro__hud-tr {
  right: 1.8rem;
  top: 1.6rem;
}

.book-intro__hud-bl {
  bottom: 1.6rem;
  font-variant-numeric: tabular-nums;
  left: 1.8rem;
}

@media (min-width: 1024px) {
  .book-intro__hud-tl,
  .book-intro__hud-bl {
    left: 2.1vw;
  }

  .book-intro__hud-tl,
  .book-intro__hud-tr {
    top: 1.6vw;
  }

  .book-intro__hud-tr {
    right: 2.1vw;
  }

  .book-intro__hud-bl {
    bottom: 1.6vw;
  }
}

.book-intro__skip {
  background: rgba(11, 11, 11, 0.6);
  border: 1px solid rgba(236, 230, 218, 0.32);
  bottom: 1.2rem;
  color: #ece6da;
  cursor: pointer;
  min-height: 4.4rem;
  padding: 0.55rem 1.4rem;
  position: absolute;
  right: 1.2rem;
  transition: background-color 0.2s ease, border-color 0.2s ease;
  z-index: 20;
}

@media (min-width: 1024px) {
  .book-intro__skip {
    bottom: 1.2vw;
    min-height: 0;
    padding: 0.55vw 1vw;
    right: 1.6vw;
  }
}

.book-intro__skip:hover {
  background: var(--c-signal);
  border-color: var(--c-signal);
  color: #ffffff;
}

/* ── Open spread (final hold) ───────────────────────────────────────────── */

.open-book {
  backface-visibility: hidden;
  background-color: #ebe5d9;
  display: flex;
  flex-direction: column;
  height: 100%;
  left: 0;
  opacity: 0;
  overflow: hidden;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 100%;
}

.open-book--visible {
  opacity: 1;
  pointer-events: auto;
}

/* No will-change: transform here. It makes Chrome rasterize the spread once
   at its small starting size and scale that bitmap up through the dive, so
   the title and video landed soft. Without it the layer re-rasterizes crisp. */
.open-book--animating {
  will-change: opacity;
}

.open-book__grain {
  background-image: var(--intro-grain-url, none);
  background-repeat: repeat;
  inset: 0;
  mix-blend-mode: multiply;
  opacity: 0.06;
  pointer-events: none;
  position: absolute;
  z-index: 15;
}

.open-book__page {
  position: relative;
  width: 100%;
}

/* ── FULL PAGE (hero video) ─────────────────────────────────────────────── */
.open-book__page--upper {
  height: 100%;
}

.upper-frame {
  background-color: #0b0b0b;
  height: 100%;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.upper-frame__video {
  display: block;
  height: 100%;
  object-fit: cover;
  object-position: center;
  opacity: 0;
  transform: scale(1.08);
  transition:
    opacity 1.4s cubic-bezier(0.22, 1, 0.36, 1),
    transform 2.4s cubic-bezier(0.22, 1, 0.36, 1);
  width: 100%;
}

.upper-frame__video--revealed {
  opacity: 1;
  transform: scale(1);
}

@media (prefers-reduced-motion: reduce) {
  .upper-frame__video {
    transform: none;
    transition: none;
  }
}

/* The HUD waits for the video, so the hand-off frame is only the heading. */
.upper-frame .upper-hud {
  opacity: 0;
  transition: opacity 0.9s ease 0.5s;
}

.upper-frame--live .upper-hud {
  opacity: 1;
}

.upper-hud {
  color: #f4f1ea;
  display: flex;
  flex-direction: column;
  inset: 0;
  justify-content: space-between;
  padding: 1rem 1.4rem 1.4rem;
  pointer-events: none;
  position: absolute;
  z-index: 4;
}

@media (min-width: 1024px) {
  .upper-hud {
    padding: 1.1vw 1.6vw 1.3vw;
  }
}

.upper-hud__top,
.upper-hud__bottom {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.upper-hud__crosshairs {
  display: flex;
  justify-content: space-between;
  opacity: 0.65;
  padding: 0 2%;
}

.crosshair {
  font-family: var(--font-sans);
  font-size: 1.6rem;
  font-weight: 300;
  line-height: 1;
}

.hud-play-btn {
  align-items: center;
  background: transparent;
  border: 0;
  color: #f4f1ea;
  cursor: pointer;
  display: inline-flex;
  height: 2rem;
  padding: 0;
  pointer-events: all;
  position: relative;
  width: 2rem;
}

/* Bigger invisible tap area on touch screens */
.hud-play-btn::before {
  content: '';
  inset: -1.2rem;
  position: absolute;
}

.pause-bars {
  display: inline-flex;
  gap: 0.35rem;
}

.pause-bars i {
  background-color: currentColor;
  display: block;
  height: 1.1rem;
  width: 0.22rem;
}

.hud-time {
  font-variant-numeric: tabular-nums;
}

.upper-hud__progress {
  background-color: rgba(244, 241, 234, 0.45);
  bottom: 0.6rem;
  height: 2px;
  left: 1.4rem;
  position: absolute;
  right: 1.4rem;
}

@media (min-width: 1024px) {
  .upper-hud__progress {
    bottom: 0.6vw;
    left: 1.6vw;
    right: 1.6vw;
  }
}

.upper-hud__progress-fill {
  background-color: var(--c-signal);
  height: 100%;
  transition: width 0.15s linear;
}

/* ── BOREDLAB centred on the video ──────────────────────────────────────── */
.hero-title-shade {
  background: radial-gradient(ellipse 60% 40% at 50% 50%, rgba(0, 0, 0, 0.32) 0%, rgba(0, 0, 0, 0) 100%);
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 2;
}

.hero-title {
  color: #f4f1ea;
  font-family: var(--font-sans);
  font-size: min(18vw, 30vh);
  font-weight: 900;
  left: 50%;
  letter-spacing: -0.055em;
  line-height: 0.8;
  margin: 0;
  pointer-events: none;
  position: absolute;
  text-shadow: 0 0.04em 0.18em rgba(0, 0, 0, 0.25);
  top: 50%;
  transform: translate(-50%, -50%) scaleY(1.06);
  transition: opacity 0.55s ease;
  white-space: nowrap;
  z-index: 3;
}

.hero-title--liquid {
  opacity: 0;
}

.hud-scroll {
  opacity: 0.8;
}

@media (max-width: 767px) {
  .hud-scroll,
  .hud-long {
    display: none;
  }
}

.ed-label {
  font-family: var(--font-sans);
  font-size: 1rem;
  letter-spacing: 0.09em;
  line-height: 1.25;
  text-transform: uppercase;
}

@media (min-width: 1024px) {
  .ed-label {
    font-size: 0.72vw;
  }
}

.ed-label--dark {
  color: #111111;
}

.ed-label--muted {
  color: rgba(17, 17, 17, 0.52);
}
</style>
