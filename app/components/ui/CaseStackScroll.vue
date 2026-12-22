<script setup lang="ts">
import { PROJECTS } from '~/data/projects'

export interface StackCardItem {
  title: string
  category: string
  slotId?: string
  image?: string
  href: string
}

const props = withDefaults(
  defineProps<{
    cards?: StackCardItem[]
    tagline?: [string, string]
    ctaLabel?: string
    ctaHref?: string
    countLabel?: string
    cursorLabel?: string
    height?: string
  }>(),
  {
    cards: undefined,
    tagline: () => ['AI Film Studio.', 'Great films don’t always need a shoot.'],
    ctaLabel: '',
    ctaHref: '/work',
    countLabel: 'projects',
    cursorLabel: 'View project',
    height: '100svh',
  },
)

const router = useRouter()
const nuxtApp = useNuxtApp()

const resolvedCards = computed<StackCardItem[]>(() =>
  props.cards?.length
    ? props.cards
    : PROJECTS.map((p) => ({
        title: p.title,
        category: `${p.category} · ${p.year}`,
        slotId: p.videoSlotId,
        href: `/work/${p.slug}`,
      })),
)

const FACE_W = 1600
const FACE_H = 900
const FALL = 1.6

const slotOf = (k: number, roll: number, n: number) =>
  ((((k - roll + FALL) % n) + n) % n) - FALL

const cardPose = (k: number, roll: number, hover: number, lift: number, n: number) => {
  const s = slotOf(k, roll, n)
  let y: number
  let z: number
  let rot: number
  if (s >= 0) {
    y = -s * 0.15 - s * s * 0.003
    z = -s * 0.15
    rot = Math.min(s, 1) * 13
  } else {
    y = -s * 0.75
    z = -s * 0.04
    rot = 0
  }
  if (hover >= 0 && lift > 0) {
    if (k === hover) {
      rot *= 1 - lift
      y -= lift * 0.1
      z += lift * 0.08
    } else if (s < slotOf(hover, roll, n)) {
      y += lift * 0.62
    } else {
      y -= lift * 0.05
    }
  }
  const back = Math.min(13, n - FALL)
  const opacity =
    s < -1 ? Math.max(0, (s + FALL) / 0.6) : s > back - 1.5 ? Math.max(0, (back - s) / 1.5) : 1
  return { y, z, rot, opacity, slot: s }
}

const rootRef = ref<HTMLElement | null>(null)
const cardRefs = ref<(HTMLButtonElement | null)[]>([])

const front = ref(0)
const hover = ref(-1)
const n = computed(() => resolvedCards.value.length)

const st = {
  roll: 0,
  target: 0,
  hover: -1,
  lifts: [] as number[],
  ch: 300,
  cw: 480,
  front: 0,
}

const setLift = (k: number) => {
  st.hover = k
  hover.value = k
}

const go = (d: number) => {
  st.target = Math.round(st.target) + d
}

const shownIndex = computed(() => (hover.value >= 0 ? hover.value : front.value))
const activeCard = computed(() => resolvedCards.value[shownIndex.value])

const onCardClick = (c: StackCardItem, k: number) => {
  if (hover.value !== k) {
    setLift(k)
    return
  }
  router.push(c.href)
}

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
    e.preventDefault()
    go(1)
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault()
    go(-1)
  }
}

let cleanupLayout: (() => void) | null = null
let cleanupDrag: (() => void) | null = null

onMounted(() => {
  if (!import.meta.client) return
  const root = rootRef.value
  const gsap = nuxtApp.$gsap as typeof import('gsap').default | undefined
  if (!root || !gsap) return

  const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  st.lifts = resolvedCards.value.map((_, i) => st.lifts[i] ?? 0)

  const size = () => {
    const w = root.clientWidth
    const h = root.clientHeight
    const narrow = w < 720
    st.cw = Math.min(narrow ? w * 0.92 : w * 0.62, (h * 0.60 * FACE_W) / FACE_H)
    st.ch = (st.cw * FACE_H) / FACE_W
    root.style.setProperty('--cs-cw', `${st.cw}px`)
    root.style.setProperty('--cs-ch', `${st.ch}px`)
  }

  const place = () => {
    const count = n.value
    for (let k = 0; k < count; k++) {
      const el = cardRefs.value[k]
      if (!el) continue
      const p = cardPose(k, st.roll, st.hover, st.hover >= 0 ? (st.lifts[st.hover] ?? 0) : 0, count)
      el.style.transform = `translate3d(-50%, ${(p.y * st.ch).toFixed(2)}px, ${(p.z * st.ch).toFixed(2)}px) rotateX(${(-p.rot).toFixed(2)}deg)`
      el.style.opacity = p.opacity.toFixed(3)
      el.style.zIndex = String(Math.round(1000 - p.slot * 10))
      el.style.visibility = p.opacity <= 0 ? 'hidden' : 'visible'
      el.style.setProperty('--cs-shade', Math.min(0.22, Math.max(0, (p.slot - 3) * 0.025)).toFixed(3))
    }
  }

  const tick = () => {
    const count = n.value
    const ease = isReduced() ? 1 : 0.085
    st.roll += (st.target - st.roll) * ease
    if (Math.abs(st.target - st.roll) < 0.0005) st.roll = st.target
    for (let k = 0; k < count; k++) {
      const goal = k === st.hover ? 1 : 0
      st.lifts[k] = (st.lifts[k] ?? 0) + (goal - (st.lifts[k] ?? 0)) * (isReduced() ? 1 : 0.12)
    }
    const f = ((Math.round(st.roll) % count) + count) % count
    if (f !== st.front) {
      st.front = f
      front.value = f
    }
    place()
  }

  size()
  place()
  const ro = new ResizeObserver(() => {
    size()
    place()
  })
  ro.observe(root)
  gsap.ticker.add(tick)
  cleanupLayout = () => {
    ro.disconnect()
    gsap.ticker.remove(tick)
  }

  // Wheel, drag, and swipe roll the stack
  let snap = 0
  let drag: { id: number; y: number; t: number; moved: boolean } | null = null
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
    const px = e.deltaMode === 1 ? delta * 32 : delta
    st.target += px / 360
    window.clearTimeout(snap)
    snap = window.setTimeout(() => {
      st.target = Math.round(st.target)
    }, 160)
  }
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag = { id: e.pointerId, y: e.clientY, t: st.target, moved: false }
  }
  const onMove = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const d = drag.y - e.clientY
    if (!drag.moved && Math.abs(d) > 6) {
      drag.moved = true
      root.setPointerCapture(e.pointerId)
    }
    if (drag.moved) st.target = drag.t + d / (st.ch * 0.42)
  }
  const onUp = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    if (drag.moved) {
      st.target = Math.round(st.target)
      root.addEventListener('click', (c) => c.stopPropagation(), { capture: true, once: true })
    }
    drag = null
  }
  root.addEventListener('wheel', onWheel, { passive: false })
  root.addEventListener('pointerdown', onDown)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerup', onUp)
  root.addEventListener('pointercancel', onUp)
  cleanupDrag = () => {
    root.removeEventListener('wheel', onWheel)
    root.removeEventListener('pointerdown', onDown)
    root.removeEventListener('pointermove', onMove)
    root.removeEventListener('pointerup', onUp)
    root.removeEventListener('pointercancel', onUp)
    window.clearTimeout(snap)
  }
})

onBeforeUnmount(() => {
  cleanupLayout?.()
  cleanupDrag?.()
})
</script>

<template>
  <section
    ref="rootRef"
    class="cs-root"
    :class="{ 'cs-lifting': hover >= 0 }"
    :style="{ '--cs-h': height }"
    aria-label="Case studies drawer"
    @keydown="onKeyDown"
  >
    <div class="cs-stage">
      <button
        v-for="(c, k) in resolvedCards"
        :key="c.href"
        :ref="(el) => { cardRefs[k] = el as HTMLButtonElement | null }"
        type="button"
        class="cs-card"
        :class="{ 'cs-on': k === hover }"
        :data-cursor="cursorLabel"
        :aria-label="`${c.title}, ${c.category}`"
        :tabindex="k === front ? 0 : -1"
        @pointerenter="(e) => e.pointerType === 'mouse' && setLift(k)"
        @pointerleave="(e) => e.pointerType === 'mouse' && st.hover === k && setLift(-1)"
        @focus="setLift(k)"
        @blur="setLift(-1)"
        @click="onCardClick(c, k)"
      >
        <span class="cs-card-in">
          <MediaSlot
            v-if="c.slotId"
            :slot-id="c.slotId"
            :autoplay-in-view="true"
            :loop="true"
            :muted="true"
          />
          <img v-else-if="c.image" :src="c.image" alt="" draggable="false" />
        </span>
      </button>
    </div>

    <div class="cs-label cs-left" aria-live="polite">
      <span class="cs-mono">{{ hover >= 0 ? activeCard?.category : `${shownIndex + 1} / ${n}` }}</span>
      <span class="cs-big">{{ hover >= 0 ? activeCard?.title : activeCard?.category }}</span>
    </div>

    <div class="cs-label cs-right">
      <span class="cs-big">{{ n }} {{ countLabel }}</span>
      <div class="cs-controls">
        <button type="button" class="cs-step" aria-label="Previous project" @click="go(-1)">&larr;</button>
        <button type="button" class="cs-step" aria-label="Next project" @click="go(1)">&rarr;</button>
      </div>
    </div>

    <div class="cs-mono cs-tag">
      {{ tagline[0] }}<br />{{ tagline[1] }}
    </div>

    <NuxtLink v-if="ctaLabel" class="cs-mono cs-cta" :to="ctaHref">
      <span aria-hidden="true">&rdsh;</span> {{ ctaLabel }}
    </NuxtLink>
  </section>
</template>

<style scoped>
.cs-root {
  background: transparent;
  color: var(--c-ink, #0b0b0b);
  container: cs / inline-size;
  font-family: var(--font-sans);
  height: var(--cs-h);
  min-height: 460px;
  overflow: hidden;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  width: 100%;
  z-index: 2;
}

.cs-stage {
  inset: 0;
  perspective: 1100px;
  perspective-origin: 50% 0%;
  position: absolute;
  touch-action: pan-y;
}

.cs-card {
  backface-visibility: hidden;
  background: #111;
  border: 0;
  border-radius: 1.2rem;
  box-shadow: 0 -1px 0 rgba(0, 0, 0, 0.08), 0 18px 40px -22px rgba(0, 0, 0, 0.45);
  cursor: pointer;
  height: var(--cs-ch);
  left: 50%;
  margin-top: calc(var(--cs-ch) / -2);
  outline: none;
  overflow: hidden;
  padding: 0;
  position: absolute;
  top: 86%;
  transform-origin: 50% 50%;
  width: var(--cs-cw);
  will-change: transform;
}

.cs-card::after {
  background: #000;
  content: '';
  inset: 0;
  opacity: var(--cs-shade, 0);
  pointer-events: none;
  position: absolute;
  transition: opacity 0.2s;
}

.cs-card:focus-visible {
  outline: 2px solid var(--c-signal, #fec52d);
  outline-offset: 4px;
}

.cs-card-in {
  display: block;
  inset: 0;
  overflow: hidden;
  position: absolute;
}

.cs-card-in img {
  display: block;
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.cs-label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  pointer-events: none;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 20;
}

.cs-left {
  left: clamp(16px, 2.4cqw, 36px);
  max-width: calc((100% - var(--cs-cw, 62cqw)) / 2 - clamp(24px, 3cqw, 44px));
}

.cs-right {
  align-items: flex-end;
  max-width: calc((100% - var(--cs-cw, 62cqw)) / 2 - clamp(24px, 3cqw, 44px));
  right: clamp(16px, 2.4cqw, 36px);
  text-align: right;
}

.cs-controls {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
  pointer-events: auto;
}

.cs-step {
  align-items: center;
  background: rgba(11, 11, 11, 0.08);
  border: 1px solid rgba(11, 11, 11, 0.14);
  border-radius: 999px;
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  font-size: 1.2rem;
  height: 3rem;
  justify-content: center;
  transition: background-color 0.2s ease, border-color 0.2s ease;
  width: 3rem;
}

.cs-step:hover {
  background: var(--c-signal, #fec52d);
  border-color: var(--c-signal, #fec52d);
}

.cs-big {
  font-size: clamp(15px, 1.35cqw, 22px);
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.1;
}

.cs-mono {
  font-family: var(--font-sans);
  font-size: clamp(10px, 0.72cqw, 12px);
  letter-spacing: 0.08em;
  line-height: 1.45;
  text-transform: uppercase;
}

.cs-tag {
  bottom: clamp(16px, 2.6cqw, 34px);
  left: clamp(16px, 2.4cqw, 36px);
  pointer-events: none;
  position: absolute;
  z-index: 20;
}

.cs-cta {
  background: rgba(11, 11, 11, 0.08);
  border-radius: 3px;
  bottom: clamp(14px, 2.4cqw, 30px);
  color: inherit;
  padding: 0.55em 0.9em;
  position: absolute;
  right: clamp(16px, 2.4cqw, 36px);
  text-decoration: none;
  transition: background-color 0.2s;
  z-index: 20;
}

.cs-cta:hover {
  background: var(--c-signal, #fec52d);
}

@container cs (max-width: 720px) {
  .cs-stage {
    bottom: 72px;
    overflow: hidden;
    top: 64px;
  }

  .cs-card {
    top: 82%;
  }

  .cs-label {
    top: clamp(16px, 4cqw, 28px);
    transform: none;
  }

  .cs-big {
    font-size: 15px;
  }
}
</style>
