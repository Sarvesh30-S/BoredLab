<script setup lang="ts">
/**
 * The page's last frame is a blank storyboard panel the visitor can draw in.
 * A pale sketch draws itself first as an invitation and clears on first touch.
 */
type Point = [number, number]

const canvasRef = ref<HTMLCanvasElement | null>(null)
const frameRef = ref<HTMLElement | null>(null)
const drawn = ref(false)
const inView = ref(false)

/** Points are stored as fractions of the frame so a resize keeps the drawing. */
let strokes: Point[][] = []
let current: Point[] | null = null
let resizeObserver: ResizeObserver | null = null
let viewObserver: IntersectionObserver | null = null

const drawStroke = (points: Point[], from = 0) => {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  const first = points[0]
  if (!canvas || !ctx || !first) return
  const { width: w, height: h } = canvas
  const at = (i: number): Point => {
    const [x, y] = points[Math.min(Math.max(i, 0), points.length - 1)] ?? first
    return [x * w, y * h]
  }
  const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

  ctx.strokeStyle = '#0b0b0b'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(2, h * 0.007)
  ctx.beginPath()
  if (points.length === 1) {
    ctx.moveTo(...at(0))
    ctx.lineTo(...at(0))
  }
  for (let i = Math.max(1, from); i < points.length; i++) {
    ctx.moveTo(...mid(at(i - 2), at(i - 1)))
    ctx.quadraticCurveTo(...at(i - 1), ...mid(at(i - 1), at(i)))
  }
  ctx.stroke()
}

const resize = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(canvas.clientWidth * dpr)
  canvas.height = Math.round(canvas.clientHeight * dpr)
  strokes.forEach((s) => drawStroke(s))
}

const pointOf = (e: PointerEvent): Point => {
  const r = canvasRef.value!.getBoundingClientRect()
  return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
}

const start = (e: PointerEvent) => {
  if (e.button !== 0 || !e.isPrimary) return
  canvasRef.value?.setPointerCapture(e.pointerId)
  current = [pointOf(e)]
  strokes.push(current)
  // Wait for movement on touch, so resting a finger leaves no dot.
  if (e.pointerType !== 'touch') {
    drawn.value = true
    drawStroke(current)
  }
}

const move = (e: PointerEvent) => {
  if (!current) return
  drawn.value = true
  const events = e.getCoalescedEvents?.() ?? []
  const from = current.length
  for (const ev of events.length ? events : [e]) current.push(pointOf(ev))
  drawStroke(current, from)
}

const end = () => {
  current = null
}

/** The browser took the gesture over (a pinch, a call): forget that stroke. */
const cancel = () => {
  if (!current) return
  strokes = strokes.filter((s) => s !== current)
  current = null
  drawn.value = strokes.length > 0
  resize()
}

const clear = () => {
  strokes = []
  drawn.value = false
  resize()
}

onMounted(() => {
  if (!canvasRef.value || !frameRef.value) return
  resize()
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvasRef.value)
  viewObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      inView.value = true
      viewObserver?.disconnect()
    },
    { threshold: 0.35 },
  )
  viewObserver.observe(frameRef.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  viewObserver?.disconnect()
})
</script>

<template>
  <section class="sketch gutters">
    <h2 class="sketch__title">Now draw yours.</h2>

    <div ref="frameRef" class="sketch__frame" :class="{ 'is-drawn': drawn, 'is-in': inView }">
      <svg class="sketch__guide" viewBox="0 0 160 90" fill="none" aria-hidden="true">
        <path pathLength="1" d="M8 66c22-3 41 2 62-1s50 3 82-1" />
        <path pathLength="1" d="M10 65c12-9 19-22 28-29 9 6 13 14 20 18 6-5 9-10 15-13 9 7 14 17 24 23" />
        <path pathLength="1" d="M131 25c0 6-5 10-10 10s-10-5-10-10 5-11 11-10 10 5 9 11" />
        <path pathLength="1" d="M112 53c0 2-2 4-4 4s-4-2-4-4 2-5 4-4 4 2 4 4M108 57c1 5 0 9 0 13M108 61c-3 2-5 4-6 6M108 61c3 1 5 3 7 5M108 70c-2 4-3 7-5 10M108 70c2 3 4 6 6 10" />
      </svg>
      <canvas
        ref="canvasRef"
        class="sketch__canvas"
        aria-hidden="true"
        @pointerdown="start"
        @pointermove="move"
        @pointerup="end"
        @pointercancel="cancel"
      />
      <button v-if="drawn" type="button" class="sketch__clear" @click="clear">Start over</button>
    </div>

    <div class="sketch__foot">
      <p class="sketch__copy">
        A rough idea is enough. We’ll agree a clear scope with you, then turn it into a film.
      </p>
      <NuxtLink to="/#contact" class="sketch__link">
        <span>Tell us about it</span>
        <svg viewBox="0 0 22 19" fill="currentColor" aria-hidden="true">
          <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
        </svg>
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.sketch {
  background-color: var(--c-paper);
  padding-bottom: 6rem;
  padding-top: 11rem;
  position: relative;
}

.sketch__title {
  font-size: 12.4vw;
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 0.9;
  padding-bottom: 2.4rem;
  white-space: nowrap;
}

.sketch__frame {
  aspect-ratio: 4 / 3;
  background-color: #fff;
  border: 2px solid var(--c-ink);
  overflow: hidden;
  position: relative;
}

.sketch__guide,
.sketch__canvas {
  height: 100%;
  inset: 0;
  position: absolute;
  width: 100%;
}

.sketch__guide {
  opacity: 0.26;
  stroke: var(--c-ink);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 0.7;
  transition: opacity 0.4s ease;
}

.is-drawn .sketch__guide {
  opacity: 0;
}

.sketch__canvas {
  cursor: crosshair;
  /* Strokes go any way; the page scrolls from anywhere outside the frame. */
  touch-action: none;
  user-select: none;
}

.sketch__clear {
  color: var(--c-ink);
  cursor: pointer;
  font-size: 1.6rem;
  padding: 1.4rem;
  position: absolute;
  right: 0;
  text-decoration: underline;
  text-underline-offset: 0.25em;
  top: 0;
}

.sketch__foot {
  display: grid;
  gap: 3.2rem;
  padding-top: 2.4rem;
}

.sketch__copy {
  font-size: 1.8rem;
  letter-spacing: -0.015em;
  line-height: 1.3;
  max-width: 34ch;
}

.sketch__link {
  align-items: center;
  border-bottom: 2px solid var(--c-ink);
  display: flex;
  font-size: 3.6rem;
  font-weight: 500;
  gap: 0.5em;
  justify-content: space-between;
  letter-spacing: -0.045em;
  line-height: 1;
  padding-bottom: 0.3em;
}

.sketch__link svg {
  height: auto;
  transition: transform 0.6s var(--ease-expo-out);
  width: 0.7em;
}

.sketch__link:focus-visible,
.sketch__clear:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 4px;
}

@media (hover: hover) {
  .sketch__link:hover svg {
    transform: translateX(0.15em);
  }
}

@media (min-width: 1024px) {
  .sketch {
    padding-bottom: 5vw;
    padding-top: 13vw;
  }

  .sketch__title {
    font-size: 12.15278vw;
    line-height: 0.8;
    padding-bottom: 4vw;
  }

  .sketch__frame {
    aspect-ratio: auto;
    height: min(46vw, 72svh);
  }

  .sketch__clear {
    font-size: 1.25vw;
    padding: 1.2vw;
  }

  .sketch__foot {
    align-items: end;
    display: flex;
    justify-content: space-between;
    padding-top: 2.4vw;
  }

  .sketch__copy {
    font-size: 1.6vw;
  }

  .sketch__link {
    font-size: 4.4vw;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .sketch__guide path {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }

  /* Round caps would leave dots where each undrawn line begins. */
  .sketch__frame:not(.is-in) .sketch__guide {
    opacity: 0;
  }

  .is-in .sketch__guide path {
    animation: sketch-draw 1.3s ease-in-out forwards;
  }

  .is-in .sketch__guide path:nth-child(2) {
    animation-delay: 0.7s;
  }

  .is-in .sketch__guide path:nth-child(3) {
    animation-delay: 1.5s;
  }

  .is-in .sketch__guide path:nth-child(4) {
    animation-delay: 2.1s;
  }

  @keyframes sketch-draw {
    to {
      stroke-dashoffset: 0;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .sketch__guide,
  .sketch__link svg {
    transition: none;
  }
}
</style>
