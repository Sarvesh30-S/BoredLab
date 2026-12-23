<script setup lang="ts">
import gsap from 'gsap'

export interface RulerCarouselItem {
  id: string | number
  title: string
  /** Shown instead of the title text when set */
  logo?: { src: string; width: number; height: number }
}

const props = withDefaults(
  defineProps<{
    items: RulerCarouselItem[]
    autoPlayMs?: number
  }>(),
  {
    autoPlayMs: 1850,
  },
)

const rootRef = ref<HTMLElement | null>(null)
const viewportRef = ref<HTMLElement | null>(null)
const trackRef = ref<HTMLElement | null>(null)

const n = computed(() => props.items.length)
const infiniteItems = computed(() => {
  const out: { key: string; title: string; logo: RulerCarouselItem['logo']; originalIndex: number }[] = []
  for (let copy = 0; copy < 3; copy++) {
    props.items.forEach((item, originalIndex) => {
      out.push({
        key: `${copy}-${item.id}`,
        title: item.title,
        logo: item.logo,
        originalIndex,
      })
    })
  }
  return out
})

const activeIndex = ref(Math.max(0, props.items.length + Math.min(2, props.items.length - 1)))
const isResetting = ref(false)
const isVisible = ref(true)
const viewportWidth = ref(1200)
const isMobile = ref(false)

// Phones: sized to the screen, so the active mark and both neighbours fit.
const itemWidth = computed(() => (isMobile.value ? Math.round(viewportWidth.value * 0.3) : 380))
const itemGap = computed(() => (isMobile.value ? Math.round(viewportWidth.value * 0.055) : 88))
const step = computed(() => itemWidth.value + itemGap.value)

const targetXFor = (idx: number) =>
  viewportWidth.value / 2 - (idx * step.value + itemWidth.value / 2)

const ticks = computed(() => {
  const count = isMobile.value ? 33 : 65
  const mid = Math.floor(count / 2)
  return Array.from({ length: count }, (_, i) => {
    const isCenter = i === mid
    const isMajor = i % 4 === 0
    return {
      i,
      left: `${(i / (count - 1)) * 100}%`,
      kind: isCenter ? 'center' : isMajor ? 'major' : 'minor',
    }
  })
})

let snapTimer: number | null = null
let autoTimer: number | null = null
let ro: ResizeObserver | null = null
let io: IntersectionObserver | null = null
let swipeStartX = 0
let swiping = false

const isReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const animateTo = (idx: number, instant = false) => {
  const track = trackRef.value
  if (!track) return
  const x = targetXFor(idx)
  if (instant || isReduced()) {
    gsap.set(track, { x })
  } else {
    gsap.to(track, {
      x,
      duration: 0.5,
      ease: 'power3.out',
      overwrite: true,
    })
  }
}

const normalizeLoop = () => {
  if (!n.value) return
  if (activeIndex.value < n.value) {
    isResetting.value = true
    activeIndex.value += n.value
    animateTo(activeIndex.value, true)
    requestAnimationFrame(() => {
      isResetting.value = false
    })
  } else if (activeIndex.value >= n.value * 2) {
    isResetting.value = true
    activeIndex.value -= n.value
    animateTo(activeIndex.value, true)
    requestAnimationFrame(() => {
      isResetting.value = false
    })
  }
}

const scheduleAuto = () => {
  if (autoTimer) {
    window.clearInterval(autoTimer)
    autoTimer = null
  }
  if (props.autoPlayMs <= 0 || isReduced()) return
  autoTimer = window.setInterval(() => {
    if (isVisible.value && !swiping && !isResetting.value && n.value > 1) {
      goTo(activeIndex.value + 1, false)
    }
  }, props.autoPlayMs)
}

const goTo = (nextIdx: number, resetAuto = true) => {
  if (isResetting.value || !n.value) return
  if (snapTimer) {
    window.clearTimeout(snapTimer)
    snapTimer = null
  }
  activeIndex.value = nextIdx
  animateTo(nextIdx, false)
  if (nextIdx < n.value || nextIdx >= n.value * 2) {
    snapTimer = window.setTimeout(normalizeLoop, 520)
  }
  if (resetAuto) scheduleAuto()
}

const handleItemClick = (clickedIdx: number) => {
  if (isResetting.value || !n.value) return
  const orig = clickedIdx % n.value
  const candidates = [orig, orig + n.value, orig + n.value * 2]
  let best = candidates[0]!
  let bestDist = Math.abs(best - activeIndex.value)
  for (const c of candidates) {
    const d = Math.abs(c - activeIndex.value)
    if (d < bestDist) {
      bestDist = d
      best = c
    }
  }
  goTo(best)
}

const handlePrevious = () => goTo(activeIndex.value - 1)
const handleNext = () => goTo(activeIndex.value + 1)

const onPointerDown = (e: PointerEvent) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  swipeStartX = e.clientX
  swiping = true
}

// Touch: the row follows the finger, then settles on the nearest mark.
const onPointerMove = (e: PointerEvent) => {
  if (!swiping || e.pointerType === 'mouse' || !trackRef.value) return
  const dx = Math.max(-step.value, Math.min(step.value, e.clientX - swipeStartX))
  gsap.killTweensOf(trackRef.value)
  gsap.set(trackRef.value, { x: targetXFor(activeIndex.value) + dx })
}

const onPointerUp = (e: PointerEvent) => {
  if (!swiping) return
  swiping = false
  const dx = e.clientX - swipeStartX
  if (Math.abs(dx) > 36) {
    goTo(activeIndex.value + (dx < 0 ? 1 : -1))
  } else if (e.pointerType !== 'mouse') {
    animateTo(activeIndex.value)
  }
}

const onPointerCancel = () => {
  if (!swiping) return
  swiping = false
  animateTo(activeIndex.value)
}

const measure = () => {
  if (!viewportRef.value) return
  viewportWidth.value = viewportRef.value.clientWidth || window.innerWidth
  isMobile.value = window.innerWidth < 768
  animateTo(activeIndex.value, true)
}

const onKeyDown = (e: KeyboardEvent) => {
  if (isResetting.value) return
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return
  if (!viewportRef.value) return
  const r = viewportRef.value.getBoundingClientRect()
  if (r.bottom < 0 || r.top > window.innerHeight) return
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    handlePrevious()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    handleNext()
  }
}

onMounted(() => {
  measure()
  if (viewportRef.value && typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(measure)
    ro.observe(viewportRef.value)
  }
  if (rootRef.value && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      ([entry]) => {
        isVisible.value = !!entry?.isIntersecting
      },
      { threshold: 0.1 },
    )
    io.observe(rootRef.value)
  }
  scheduleAuto()
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  if (snapTimer) window.clearTimeout(snapTimer)
  if (autoTimer) window.clearInterval(autoTimer)
  ro?.disconnect()
  io?.disconnect()
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div
    ref="rootRef"
    class="ruler-carousel"
  >
    <div class="ruler-carousel__stage">
      <!-- Top Ruler -->
      <div class="ruler-lines ruler-lines--top" aria-hidden="true">
        <span
          v-for="t in ticks"
          :key="`top-${t.i}`"
          class="ruler-tick"
          :class="`ruler-tick--${t.kind}`"
          :style="{ left: t.left }"
        />
      </div>

      <!-- Track Viewport -->
      <div
        ref="viewportRef"
        class="ruler-carousel__viewport"
        @pointerdown="onPointerDown"
        @pointermove.passive="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
      >
        <div
          ref="trackRef"
          class="ruler-carousel__track"
          :style="{ gap: `${itemGap}px` }"
        >
          <button
            v-for="(item, idx) in infiniteItems"
            :key="item.key"
            type="button"
            class="ruler-carousel__item"
            :class="{
              'is-active': idx === activeIndex,
              'is-instant': isResetting,
            }"
            :style="{ width: `${itemWidth}px` }"
            @click="handleItemClick(idx)"
          >
            <img
              v-if="item.logo"
              :src="item.logo.src"
              :alt="item.title"
              :width="item.logo.width"
              :height="item.logo.height"
              :style="{ '--logo-w': Math.sqrt(item.logo.width / item.logo.height) }"
              class="ruler-carousel__logo"
              draggable="false"
              loading="lazy"
            >
            <span v-else class="ruler-carousel__title">{{ item.title }}</span>
          </button>
        </div>
      </div>

      <!-- Bottom Ruler -->
      <div class="ruler-lines ruler-lines--bottom" aria-hidden="true">
        <span
          v-for="t in ticks"
          :key="`bot-${t.i}`"
          class="ruler-tick"
          :class="`ruler-tick--${t.kind}`"
          :style="{ left: t.left }"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.ruler-carousel {
  display: flex;
  flex-direction: column;
  padding: 2rem 0 1.6rem;
  user-select: none;
  width: 100%;
}

.ruler-carousel__stage {
  display: flex;
  flex-direction: column;
  height: 19rem;
  justify-content: center;
  position: relative;
  width: 100%;
}

@media (max-width: 767px) {
  .ruler-carousel__stage {
    height: 13rem;
  }
}

.ruler-lines {
  height: 2.8rem;
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  position: relative;
  width: 100%;
}

.ruler-tick {
  background: color-mix(in srgb, var(--c-ink) 20%, transparent);
  height: 0.9rem;
  position: absolute;
  transform: translateX(-50%);
  width: 1.5px;
}

.ruler-lines--top .ruler-tick {
  top: 0;
}

.ruler-lines--bottom .ruler-tick {
  bottom: 0;
}

.ruler-tick--major {
  background: color-mix(in srgb, var(--c-ink) 55%, transparent);
  height: 1.5rem;
}

.ruler-tick--center {
  background: var(--c-signal, #fec52d);
  height: 2.8rem;
  width: 2px;
}

.ruler-carousel__viewport {
  align-items: center;
  display: flex;
  flex: 1;
  mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent);
  overflow: hidden;
  position: relative;
  touch-action: pan-y;
  width: 100%;
}

.ruler-carousel__track {
  align-items: center;
  display: flex;
  will-change: transform;
}

.ruler-carousel__item {
  align-items: center;
  background: transparent;
  border: 0;
  color: color-mix(in srgb, var(--c-ink) 38%, transparent);
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  font-family: var(--font-sans);
  font-size: clamp(2.2rem, 3.4vw, 5.2rem);
  font-weight: 600;
  justify-content: center;
  letter-spacing: -0.025em;
  opacity: 0.4;
  padding: 0;
  transform: scale(0.76);
  transition:
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.35s ease,
    color 0.25s ease;
  white-space: nowrap;
}

.ruler-carousel__item:hover {
  color: var(--c-ink);
  opacity: 0.72;
}

.ruler-carousel__item.is-active {
  color: var(--c-ink);
  opacity: 1;
  transform: scale(1);
}

.ruler-carousel__item.is-instant {
  transition: none;
}

/* Equal area rather than equal height, so wide and square marks balance. */
.ruler-carousel__logo {
  display: block;
  filter: grayscale(1);
  height: auto;
  transition: filter 0.35s ease;
  width: calc(var(--logo-w) * 16vw);
}

.ruler-carousel__item:hover .ruler-carousel__logo,
.ruler-carousel__item.is-active .ruler-carousel__logo {
  filter: none;
}

.ruler-carousel__item.is-instant .ruler-carousel__logo {
  transition: none;
}

@media (max-width: 767px) {
  .ruler-carousel__viewport {
    mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
  }

  .ruler-carousel__item {
    transform: scale(0.6);
  }
}

@media (min-width: 768px) {
  .ruler-carousel__logo {
    width: calc(var(--logo-w) * 12.4rem);
  }
}

.ruler-carousel__title {
  position: relative;
}

.ruler-carousel__item.is-active .ruler-carousel__title::after {
  background: var(--c-signal, #fec52d);
  bottom: -0.45rem;
  content: '';
  height: 2px;
  left: 15%;
  position: absolute;
  right: 15%;
}
</style>
