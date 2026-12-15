<script setup lang="ts">
/**
 * KineticWordmark: razor-sharp editorial typography at rest that unzips into
 * 4 optical horizontal scan-slices on hover (revealing a #fec52d yellow core),
 * triggers a 35mm glyph-shutter ripple on click, and disperses slice-by-slice
 * as you scroll down.
 */
const props = withDefaults(
  defineProps<{
    text?: string
    evaporate?: number
    accentColor?: string
  }>(),
  {
    text: 'BOREDLAB',
    evaporate: 0,
    accentColor: '#fec52d',
  },
)

const emit = defineEmits<{
  ready: []
}>()

const { reducedMotion } = useReducedMotion()

const wrapRef = ref<HTMLElement | null>(null)
const cellRefs = ref<HTMLElement[]>([])

const baseLetters = computed(() => Array.from(props.text))
const displayChars = ref<string[]>(Array.from(props.text))

// 4 horizontal optical slices with 0.6% overlap so resting letters have zero subpixel seams.
const SLICE_CLIPS = [
  'inset(0% 0 74.4% 0)',
  'inset(24.4% 0 49.4% 0)',
  'inset(49.4% 0 24.4% 0)',
  'inset(74.4% 0 0% 0)',
] as const
const SLICE_DIRS = [1, -0.85, 0.95, -1.1] as const
const EVAP_STAGGER = [0.14, 0.44, 0.08, 0.54, 0.24, 0.58, 0.18, 0.48]
const SCRAMBLE_POOL = 'BOREDLAB01X#*/'

interface LetterState {
  energy: number
  energyV: number
  dir: number
  dirV: number
  targetEnergy: number
  targetDir: number
  burst: number
}

const states: LetterState[] = []
let rafId = 0
let lastTs = 0
let cachedCenters: number[] = []
let cachedRect: DOMRect | null = null
let burstTimer = 0

const ensureStates = (len: number) => {
  while (states.length < len) {
    states.push({
      energy: 0,
      energyV: 0,
      dir: 1,
      dirV: 0,
      targetEnergy: 0,
      targetDir: 1,
      burst: 0,
    })
  }
}

const measureLetters = () => {
  const wrap = wrapRef.value
  if (!wrap) return
  cachedRect = wrap.getBoundingClientRect()
  cachedCenters = cellRefs.value.map((el) => {
    const r = el.getBoundingClientRect()
    return r.left + r.width / 2
  })
}

const applyStyles = () => {
  const evap = Math.min(1, Math.max(0, props.evaporate))
  const cells = cellRefs.value

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i]
    const st = states[i]
    if (!cell || !st) continue

    const stag = EVAP_STAGGER[i % EVAP_STAGGER.length] ?? 0.3
    const localEvap = Math.min(1, Math.max(0, (evap - stag * 0.28) / 0.72))
    const active = Math.min(1.4, st.energy + st.burst * 1.15)
    const shearPx = active * st.dir * 22

    const echo = cell.querySelector('.kw__echo') as HTMLElement | null
    const slices = cell.querySelectorAll<HTMLElement>('.kw__slice')

    if (echo) {
      const echoOp = Math.min(1, active * 1.15) * (1 - localEvap)
      echo.style.opacity = echoOp > 0.01 ? echoOp.toFixed(3) : '0'
      echo.style.transform = `translate3d(${(-shearPx * 0.18).toFixed(1)}px, ${(-localEvap * 36).toFixed(1)}px, 0)`
    }

    for (let s = 0; s < slices.length; s++) {
      const slice = slices[s]
      if (!slice) continue
      const sDir = SLICE_DIRS[s] ?? 1
      const dx = shearPx * sDir + localEvap * sDir * (24 + stag * 28)
      const dy = -localEvap * (34 + stag * 32 + s * 6) - active * (s === 0 ? 4 : s === 3 ? -3 : 0)
      slice.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`
      slice.style.opacity = String(1 - localEvap)
      slice.style.filter = localEvap > 0.01 ? `blur(${(localEvap * 11).toFixed(1)}px)` : ''
    }
  }
}

const isSimActive = (): boolean => {
  for (let i = 0; i < baseLetters.value.length; i++) {
    const st = states[i]
    if (!st) continue
    if (
      st.burst > 0.005 ||
      Math.abs(st.targetEnergy - st.energy) > 0.004 ||
      Math.abs(st.energyV) > 0.01 ||
      Math.abs(st.targetDir - st.dir) > 0.01
    ) {
      return true
    }
  }
  return false
}

const tick = (ts: number) => {
  rafId = 0
  const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 1 / 60
  lastTs = ts

  const k = 240
  const c = 2 * 0.68 * Math.sqrt(k)

  for (let i = 0; i < baseLetters.value.length; i++) {
    const st = states[i]
    if (!st) continue
    st.energyV += ((st.targetEnergy - st.energy) * k - st.energyV * c) * dt
    st.energy += st.energyV * dt
    st.dirV += ((st.targetDir - st.dir) * 180 - st.dirV * 22) * dt
    st.dir += st.dirV * dt
    if (st.burst > 0) st.burst = Math.max(0, st.burst - dt * 2.6)
  }

  applyStyles()

  if (isSimActive()) {
    rafId = window.requestAnimationFrame(tick)
  } else {
    for (const st of states) {
      st.energy = st.targetEnergy
      st.dir = st.targetDir
      st.energyV = 0
      st.dirV = 0
      st.burst = 0
    }
    applyStyles()
  }
}

const startLoop = () => {
  if (rafId || reducedMotion.value) return
  lastTs = 0
  rafId = window.requestAnimationFrame(tick)
}

const onPointerMove = (e: PointerEvent) => {
  if (reducedMotion.value || props.evaporate > 0.35) return
  if (!cachedRect || cachedCenters.length !== baseLetters.value.length) measureLetters()
  const rect = cachedRect
  if (!rect) return

  const pad = 18
  if (
    e.clientX < rect.left - pad ||
    e.clientX > rect.right + pad ||
    e.clientY < rect.top - pad ||
    e.clientY > rect.bottom + pad
  ) {
    onPointerLeave()
    return
  }

  ensureStates(baseLetters.value.length)
  const sigma = Math.max(42, rect.width * 0.1)
  const twoSig2 = 2 * sigma * sigma

  for (let i = 0; i < cachedCenters.length; i++) {
    const st = states[i]
    const cx = cachedCenters[i]
    if (!st || cx === undefined) continue
    const dx = e.clientX - cx
    const w = Math.exp(-(dx * dx) / twoSig2)
    st.targetEnergy = w
    st.targetDir = dx >= 0 ? -1 : 1
  }
  startLoop()
}

const onPointerLeave = () => {
  for (const st of states) {
    st.targetEnergy = 0
  }
  startLoop()
}

const onShutterClick = () => {
  if (reducedMotion.value || props.evaporate > 0.35) return
  window.clearInterval(burstTimer)
  ensureStates(baseLetters.value.length)

  let step = 0
  const total = baseLetters.value.length
  for (let i = 0; i < total; i++) {
    const st = states[i]
    if (st) {
      st.burst = 1
      st.dir = i % 2 === 0 ? 1 : -1
    }
  }
  startLoop()

  burstTimer = window.setInterval(() => {
    step++
    displayChars.value = baseLetters.value.map((orig, idx) => {
      if (step > idx + 3) return orig
      if (step >= idx) {
        return SCRAMBLE_POOL[Math.floor(Math.random() * SCRAMBLE_POOL.length)] ?? orig
      }
      return orig
    })
    if (step >= total + 4) {
      window.clearInterval(burstTimer)
      displayChars.value = [...baseLetters.value]
    }
  }, 42)
}

watch(
  () => props.evaporate,
  () => {
    applyStyles()
  },
)

onMounted(() => {
  ensureStates(baseLetters.value.length)
  nextTick(() => {
    measureLetters()
    applyStyles()
    emit('ready')
  })
  window.addEventListener('resize', measureLetters, { passive: true })
})

onUnmounted(() => {
  if (rafId) window.cancelAnimationFrame(rafId)
  rafId = 0
  window.clearInterval(burstTimer)
  window.removeEventListener('resize', measureLetters)
})
</script>

<template>
  <div
    ref="wrapRef"
    class="kinetic-wordmark"
    aria-label="BOREDLAB"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="onShutterClick"
  >
    <span
      v-for="(char, idx) in displayChars"
      :key="idx"
      :ref="(el) => { if (el) cellRefs[idx] = el as HTMLElement }"
      class="kinetic-wordmark__cell"
      aria-hidden="true"
    >
      <!-- Invisible spacer preserves exact Inter Variable kerning and line metrics -->
      <span class="kw__spacer">{{ baseLetters[idx] }}</span>
      <span class="kw__echo" :style="{ color: accentColor }">{{ char }}</span>
      <span
        v-for="(clip, sIdx) in SLICE_CLIPS"
        :key="sIdx"
        class="kw__slice"
        :style="{ clipPath: clip }"
      >{{ char }}</span>
    </span>
  </div>
</template>

<style scoped>
.kinetic-wordmark {
  color: #f4f1ea;
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-sans);
  font-size: min(18vw, 30vh);
  font-weight: 900;
  left: 50%;
  letter-spacing: -0.055em;
  line-height: 0.8;
  margin: 0;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%) scaleY(1.06);
  user-select: none;
  white-space: nowrap;
  z-index: 3;
}

.kinetic-wordmark__cell {
  display: inline-block;
  position: relative;
}

.kw__spacer {
  display: inline-block;
  opacity: 0;
  pointer-events: none;
}

.kw__echo {
  display: inline-block;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  will-change: transform, opacity;
  z-index: 1;
}

.kw__slice {
  display: inline-block;
  inset: 0;
  pointer-events: none;
  position: absolute;
  text-shadow: 0 0.04em 0.18em rgba(0, 0, 0, 0.25);
  will-change: transform, opacity, filter;
  z-index: 2;
}
</style>
