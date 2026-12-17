<script setup lang="ts">
/**
 * ParticleWordmark: samples BOREDLAB in the exact Inter Variable display font
 * into ~4,000 crisp micro-particles. Particles lock cleanly at rest, scatter
 * magnetically with #fec52d yellow highlights on hover, pulse on click, and
 * evaporate upward as you scroll down.
 */
const props = withDefaults(
  defineProps<{
    text?: string
    color?: string
    accentColor?: string
    evaporate?: number
    fontWeight?: number
    letterSpacingEm?: number
    scaleY?: number
  }>(),
  {
    text: 'BOREDLAB',
    color: '#f4f1ea',
    accentColor: '#fec52d',
    evaporate: 0,
    fontWeight: 900,
    letterSpacingEm: -0.055,
    scaleY: 1.06,
  },
)

const emit = defineEmits<{
  ready: []
}>()

const { reducedMotion } = useReducedMotion()

const wrapRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

interface Particle {
  hx: number
  hy: number
  x: number
  y: number
  vx: number
  vy: number
  seed: number
  disp: number
}

let particles: Particle[] = []
let solidOff: HTMLCanvasElement | null = null
let width = 0
let height = 0
let dpr = 1
let fontSize = 180
let particleSize = 2.4
let inkBounds = { left: 0, right: 0, top: 0, bottom: 0 }

let pointerX = -9999
let pointerY = -9999
let lastHoverX = -9999
let lastHoverY = -9999
let pointerActive = false
let rafId = 0
let evapRafId = 0
let hasEmittedReady = false
let resizeObserver: ResizeObserver | null = null

const parseHex = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return [244, 241, 234]
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

const buildParticles = () => {
  const wrap = wrapRef.value
  const canvas = canvasRef.value
  if (!wrap || !canvas) return

  const rect = wrap.getBoundingClientRect()
  const w = Math.round(rect.width)
  const h = Math.round(rect.height)
  if (w < 16 || h < 8) return

  width = w
  height = h
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.round(w * dpr))
  canvas.height = Math.max(1, Math.round(h * dpr))
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`

  const cs = getComputedStyle(wrap)
  const family = cs.fontFamily || '"Inter Variable", Inter, sans-serif'
  const parsedSize = parseFloat(cs.fontSize) || Math.min(w * 0.18, h * 0.3)

  const off = document.createElement('canvas')
  off.width = w
  off.height = h
  const octx = off.getContext('2d', { willReadFrequently: true })
  if (!octx) return

  const setFont = (px: number) => {
    octx.font = `${props.fontWeight} ${px}px ${family}`
    if ('letterSpacing' in octx) {
      ;(octx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        `${props.letterSpacingEm * px}px`
    }
  }

  setFont(100)
  const w100 = Math.max(1, octx.measureText(props.text).width)
  const maxFitW = (w * 0.96 * 100) / w100
  fontSize = Math.max(18, Math.min(parsedSize, maxFitW))

  setFont(fontSize)
  const m = octx.measureText(props.text)
  const asc = m.actualBoundingBoxAscent || fontSize * 0.72
  const desc = m.actualBoundingBoxDescent || 0
  const baseline = h * 0.5 + (asc - desc) / 2

  octx.save()
  octx.translate(0, h / 2)
  octx.scale(1, props.scaleY)
  octx.translate(0, -h / 2)
  octx.textAlign = 'center'
  octx.textBaseline = 'alphabetic'
  octx.fillStyle = '#fff'
  octx.fillText(props.text, w / 2, baseline)
  octx.restore()

  // Pre-render crisp solid bold text at full DPR for the resting state
  const solid = document.createElement('canvas')
  solid.width = canvas.width
  solid.height = canvas.height
  const sctx = solid.getContext('2d')
  if (sctx) {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    sctx.font = `${props.fontWeight} ${fontSize}px ${family}`
    if ('letterSpacing' in sctx) {
      ;(sctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        `${props.letterSpacingEm * fontSize}px`
    }
    sctx.save()
    sctx.translate(0, h / 2)
    sctx.scale(1, props.scaleY)
    sctx.translate(0, -h / 2)
    sctx.textAlign = 'center'
    sctx.textBaseline = 'alphabetic'
    sctx.fillStyle = props.color
    sctx.fillText(props.text, w / 2, baseline)
    sctx.restore()
  }
  solidOff = solid

  const textW = m.width
  const pad = fontSize * 0.25
  inkBounds = {
    left: (w - textW) / 2 - pad,
    right: (w + textW) / 2 + pad,
    top: h / 2 + (baseline - asc - h / 2) * props.scaleY - pad,
    bottom: h / 2 + (baseline + desc - h / 2) * props.scaleY + pad,
  }

  // Adaptive step targets ~6,500–8,000 fine micro-particles on desktop, fine 2px grid on mobile
  const step = w < 768 ? 2 : Math.max(3, Math.round(fontSize / 72))
  particleSize = w < 768 ? 2.05 : Math.max(1.8, step * 1.02)

  const yStart = Math.max(0, Math.floor(inkBounds.top))
  const yEnd = Math.min(h - 1, Math.ceil(inkBounds.bottom))
  const xStart = Math.max(0, Math.floor(inkBounds.left))
  const xEnd = Math.min(w - 1, Math.ceil(inkBounds.right))
  const cropW = Math.max(1, xEnd - xStart + 1)
  const cropH = Math.max(1, yEnd - yStart + 1)
  const img = octx.getImageData(xStart, yStart, cropW, cropH).data
  const next: Particle[] = []

  let idx = 0
  for (let y = yStart; y <= yEnd; y += step) {
    const ry = y - yStart
    for (let x = xStart; x <= xEnd; x += step) {
      const rx = x - xStart
      const a = img[(ry * cropW + rx) * 4 + 3] ?? 0
      if (a > 110) {
        // Deterministic pseudo-random seed per particle
        const s = Math.sin(idx * 12.9898 + x * 0.17 + y * 0.31) * 43758.5453
        next.push({
          hx: x,
          hy: y,
          x,
          y,
          vx: 0,
          vy: 0,
          seed: s - Math.floor(s),
          disp: 0,
        })
        idx++
      }
    }
  }

  particles = next
  window.requestAnimationFrame(() => {
    draw()
    if (!hasEmittedReady) {
      hasEmittedReady = true
      emit('ready')
    }
  })
}

const BUCKETS = 5
const bucketIndices: number[][] = Array.from({ length: BUCKETS }, () => [])

const draw = () => {
  const canvas = canvasRef.value
  if (!canvas || !width || !height) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  const evap = Math.min(1, Math.max(0, props.evaporate))
  if (evap >= 0.995) return

  const [br, bg, bb] = parseHex(props.color)
  const [ar, ag, ab] = parseHex(props.accentColor)
  const size = particleSize * (1 - evap * 0.42)
  const half = size * 0.5

  for (let b = 0; b < BUCKETS; b++) bucketIndices[b]!.length = 0

  // Resting state: render crisp solid bold typography; break into particles only on hover
  if (evap < 0.005) {
    const hoverR = fontSize * 0.56
    const hoverR2 = hoverR * hoverR
    if (pointerActive) {
      lastHoverX = pointerX
      lastHoverY = pointerY
    }
    let anyActive = false

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]!
      const dx = p.hx - lastHoverX
      const dy = p.hy - lastHoverY
      const inZone = lastHoverX > -9000 && dx * dx + dy * dy < hoverR2
      if ((pointerActive && inZone) || p.disp > 0.025) {
        anyActive = true
        const bi =
          p.disp <= 0.05
            ? 0
            : Math.min(BUCKETS - 1, 1 + Math.floor(Math.min(0.999, p.disp) * (BUCKETS - 1)))
        bucketIndices[bi]!.push(i)
      }
    }

    if (solidOff) {
      ctx.drawImage(solidOff, 0, 0, width, height)
    }

    if (!anyActive) return

    // Erase solid text completely (100% inside 0.88R) wherever particles are active so zero ghosting shows behind
    if (solidOff && lastHoverX > -9000) {
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      const grad = ctx.createRadialGradient(lastHoverX, lastHoverY, hoverR * 0.86, lastHoverX, lastHoverY, hoverR)
      grad.addColorStop(0, 'rgba(0, 0, 0, 1)')
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(lastHoverX, lastHoverY, hoverR, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    for (let b = 0; b < BUCKETS; b++) {
      const list = bucketIndices[b]!
      if (!list.length) continue
      const t = b === 0 ? 0 : b / (BUCKETS - 1)
      const r = Math.round(br + (ar - br) * t)
      const g = Math.round(bg + (ag - bg) * t)
      const bl = Math.round(bb + (ab - bb) * t)
      const s = size * (1 + t * 0.22)
      const hs = s * 0.5
      ctx.fillStyle = `rgb(${r}, ${g}, ${bl})`
      ctx.beginPath()
      for (let j = 0; j < list.length; j++) {
        const p = particles[list[j]!]!
        ctx.rect(p.x - hs, p.y - hs, s, s)
      }
      ctx.fill()
    }
    return
  }

  // Scroll evaporation: bucket by progress into 5 batched path calls
  const maxLift = fontSize * 1.15
  const baseAlpha = 1 - Math.max(0, (evap - 0.15) / 0.85)
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!
    const localEvap = Math.min(1, Math.max(0, (evap - p.seed * 0.22) / 0.78))
    if (localEvap >= 0.99) continue
    const bi = Math.min(BUCKETS - 1, Math.floor(localEvap * BUCKETS))
    bucketIndices[bi]!.push(i)
  }

  for (let b = 0; b < BUCKETS; b++) {
    const list = bucketIndices[b]!
    if (!list.length) continue
    const tEvap = (b + 0.5) / BUCKETS
    const tColor = Math.min(1, tEvap * 0.5)
    const r = Math.round(br + (ar - br) * tColor)
    const g = Math.round(bg + (ag - bg) * tColor)
    const bl = Math.round(bb + (ab - bb) * tColor)
    const s = size * (1 - tEvap * 0.35)
    const hs = s * 0.5
    ctx.globalAlpha = Math.max(0, Math.min(1, (1 - tEvap) * baseAlpha))
    ctx.fillStyle = `rgb(${r}, ${g}, ${bl})`
    ctx.beginPath()
    for (let j = 0; j < list.length; j++) {
      const p = particles[list[j]!]!
      const localEvap = Math.min(1, Math.max(0, (evap - p.seed * 0.22) / 0.78))
      const lift = Math.pow(localEvap, 1.35) * maxLift * (0.55 + p.seed * 0.85)
      const driftX = Math.sin(p.seed * 18.0 + localEvap * 4.5) * localEvap * fontSize * 0.22
      ctx.rect(p.x + driftX - hs, p.y - lift - hs, s, s)
    }
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

const isSimActive = (): boolean => {
  if (pointerActive) return true
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!
    if (
      Math.abs(p.x - p.hx) > 0.25 ||
      Math.abs(p.y - p.hy) > 0.25 ||
      Math.abs(p.vx) > 0.1 ||
      Math.abs(p.vy) > 0.1
    ) {
      return true
    }
  }
  return false
}

const tick = () => {
  rafId = 0
  const radius = fontSize * 0.42
  const r2 = radius * radius
  const spring = 0.085
  const damp = 0.78
  const dispNorm = Math.max(12, fontSize * 0.22)

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!
    if (pointerActive) {
      const dx = p.x - pointerX
      const dy = p.y - pointerY
      const d2 = dx * dx + dy * dy
      if (d2 < r2 && d2 > 0.01) {
        const d = Math.sqrt(d2)
        const f = Math.pow(1 - d / radius, 2) * (fontSize * 0.045)
        p.vx += (dx / d) * f
        p.vy += (dy / d) * f
      }
    }

    p.vx += (p.hx - p.x) * spring
    p.vy += (p.hy - p.y) * spring
    p.vx *= damp
    p.vy *= damp
    p.x += p.vx
    p.y += p.vy
    p.disp = Math.hypot(p.x - p.hx, p.y - p.hy) / dispNorm
  }

  draw()

  if (isSimActive()) {
    rafId = window.requestAnimationFrame(tick)
  } else {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]!
      p.x = p.hx
      p.y = p.hy
      p.vx = 0
      p.vy = 0
      p.disp = 0
    }
    draw()
  }
}

const startLoop = () => {
  if (rafId || reducedMotion.value) return
  rafId = window.requestAnimationFrame(tick)
}

const toLocal = (e: PointerEvent): [number, number] | null => {
  const wrap = wrapRef.value
  if (!wrap) return null
  const r = wrap.getBoundingClientRect()
  return [e.clientX - r.left, e.clientY - r.top]
}

const onPointerMove = (e: PointerEvent) => {
  if (reducedMotion.value || props.evaporate > 0.35) {
    pointerActive = false
    return
  }
  const pt = toLocal(e)
  if (!pt) return
  const [lx, ly] = pt
  if (
    lx < inkBounds.left ||
    lx > inkBounds.right ||
    ly < inkBounds.top ||
    ly > inkBounds.bottom
  ) {
    if (pointerActive) {
      pointerActive = false
      startLoop()
    }
    return
  }
  pointerX = lx
  pointerY = ly
  pointerActive = true
  startLoop()
}

const onPointerLeave = () => {
  pointerActive = false
  startLoop()
}

const onClick = (e: PointerEvent) => {
  if (reducedMotion.value || props.evaporate > 0.35) return
  const pt = toLocal(e)
  if (!pt) return
  const [lx, ly] = pt
  if (lx < inkBounds.left || lx > inkBounds.right || ly < inkBounds.top || ly > inkBounds.bottom) return

  const pulseR = fontSize * 0.75
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]!
    const dx = p.x - lx
    const dy = p.y - ly
    const d = Math.hypot(dx, dy)
    if (d < pulseR && d > 0.5) {
      const f = (1 - d / pulseR) * (fontSize * 0.14)
      p.vx += (dx / d) * f
      p.vy += (dy / d) * f
    }
  }
  startLoop()
}

watch(
  () => props.evaporate,
  () => {
    if (rafId || evapRafId) return
    evapRafId = window.requestAnimationFrame(() => {
      evapRafId = 0
      draw()
    })
  },
)

onMounted(() => {
  const wrap = wrapRef.value
  if (!wrap) return

  const init = () => buildParticles()
  if (document.fonts) {
    const cs = getComputedStyle(wrap)
    const family = cs.fontFamily || '"Inter Variable", Inter, sans-serif'
    document.fonts
      .load(`${props.fontWeight} 100px ${family}`, props.text)
      .then(init, init)
  } else {
    init()
  }

  resizeObserver = new ResizeObserver(() => {
    const r = wrap.getBoundingClientRect()
    if (Math.round(r.width) === width && Math.round(r.height) === height) return
    buildParticles()
  })
  resizeObserver.observe(wrap)
})

onUnmounted(() => {
  if (rafId) window.cancelAnimationFrame(rafId)
  if (evapRafId) window.cancelAnimationFrame(evapRafId)
  rafId = 0
  evapRafId = 0
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div
    ref="wrapRef"
    class="particle-wordmark"
    role="img"
    aria-label="BOREDLAB"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="onClick"
  >
    <canvas
      ref="canvasRef"
      class="particle-wordmark__canvas"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.particle-wordmark {
  font-family: var(--font-sans);
  font-size: min(18vw, 30vh);
  font-weight: 900;
  inset: 0;
  letter-spacing: -0.055em;
  position: absolute;
  touch-action: pan-y;
  user-select: none;
  z-index: 3;
}

.particle-wordmark__canvas {
  display: block;
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  width: 100%;
}
</style>
