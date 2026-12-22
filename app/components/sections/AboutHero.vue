<script setup lang="ts">
/**
 * The headline has a gap where the shoot would be, and a film plays in it.
 * Scrolling opens that gap until the film fills the screen, then the studio's
 * line lights up over it word by word.
 */
const OPEN_END = 0.4
const WORDS_END = 0.88

const line = 'We’re not here to generate more content. We’re here to make better films.'.split(' ')

const rootRef = ref<HTMLElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const slotInlineRef = ref<HTMLElement | null>(null)
const slotBlockRef = ref<HTMLElement | null>(null)
const filmRef = ref<HTMLElement | null>(null)
const innerRef = ref<HTMLElement | null>(null)
const shadeRef = ref<HTMLElement | null>(null)
const wordRefs = ref<HTMLElement[]>([])

const { reducedMotion } = useReducedMotion()
const { setTheme } = useHeaderTheme()
const ready = ref(false)

const gap = { x: 0, y: 0, w: 0, h: 0 }
const state = { p: 0 }

const measure = () => {
  const stage = stageRef.value
  const slot = [slotInlineRef.value, slotBlockRef.value].find((el) => el && el.offsetWidth > 0)
  if (!stage || !slot) return
  // Offsets, not client rects: the page may be mid-transition and transformed.
  let el: HTMLElement | null = slot
  let x = 0
  let y = 0
  while (el && el !== stage) {
    x += el.offsetLeft
    y += el.offsetTop
    el = el.offsetParent as HTMLElement | null
  }
  Object.assign(gap, { x, y, w: slot.offsetWidth, h: slot.offsetHeight })
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

const render = () => {
  const stage = stageRef.value
  if (!stage || !filmRef.value || !innerRef.value || !gap.w) return
  const W = stage.offsetWidth
  const H = stage.offsetHeight
  const t = clamp01(state.p / OPEN_END)
  const e = t * t * (3 - 2 * t)

  const left = mix(gap.x, 0, e)
  const top = mix(gap.y, 0, e)
  const w = mix(gap.w, W, e)
  const h = mix(gap.h, H, e)
  filmRef.value.style.clipPath = `inset(${top}px ${W - left - w}px ${H - top - h}px ${left}px)`

  // Scale the full-screen film down so the gap always shows the whole shot.
  const s = Math.max(w / W, h / H)
  innerRef.value.style.transform = `translate(${left + w / 2 - (W * s) / 2}px, ${top + h / 2 - (H * s) / 2}px) scale(${s})`

  const read = clamp01((state.p - OPEN_END) / (WORDS_END - OPEN_END))
  if (shadeRef.value) shadeRef.value.style.opacity = String(clamp01((state.p - OPEN_END * 0.8) / 0.12) * 0.55)
  wordRefs.value.forEach((word, i) => {
    const lit = clamp01(read * (line.length + 2) - i)
    word.style.opacity = String(state.p < OPEN_END * 0.9 ? 0 : 0.16 + 0.84 * lit)
  })
}

const refresh = () => {
  if (reducedMotion.value) return
  measure()
  render()
}

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    if (!rootRef.value) return
    gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: render,
      scrollTrigger: {
        trigger: rootRef.value,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onRefresh: refresh,
      },
    })
    // White header while the film is behind it.
    ScrollTrigger.create({
      trigger: rootRef.value,
      start: () => `top+=${((rootRef.value?.offsetHeight ?? 0) - window.innerHeight) * OPEN_END * 0.86} top`,
      end: 'bottom top+=40',
      onToggle: (self) => setTheme(self.isActive ? 'light' : 'dark'),
    })
  },
  { scope: rootRef },
)

onMounted(() => {
  if (reducedMotion.value) return
  refresh()
  ready.value = true
  document.fonts?.ready.then(refresh)
})
</script>

<template>
  <section ref="rootRef" class="about-hero">
    <div ref="stageRef" class="about-hero__stage">
      <h1 class="about-hero__title">
        <span class="about-hero__line">Great films</span>
        <span class="about-hero__line">don’t always</span>
        <span class="about-hero__line">
          need a <span ref="slotInlineRef" class="about-hero__gap about-hero__gap--inline" aria-hidden="true" /> shoot.
        </span>
      </h1>
      <span ref="slotBlockRef" class="about-hero__gap about-hero__gap--block" aria-hidden="true" />

      <div ref="filmRef" class="about-hero__film" :class="{ 'is-ready': ready }">
        <div ref="innerRef" class="about-hero__inner">
          <MediaSlot slot-id="VID-HOME-HERO" :autoplay-in-view="true" />
        </div>
        <div ref="shadeRef" class="about-hero__shade" />
      </div>

      <p class="about-hero__statement">
        <template v-for="(word, i) in line" :key="i">
          <span :ref="(el) => { if (el) wordRefs[i] = el as HTMLElement }" class="about-hero__word">{{ word }}</span>{{ ' ' }}
        </template>
      </p>
    </div>
  </section>
</template>

<style scoped>
.about-hero {
  height: 300vh;
  position: relative;
}

.about-hero__stage {
  background-color: var(--c-canvas);
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  position: sticky;
  top: 0;
}

.about-hero__title {
  font-size: 16vw;
  font-weight: 500;
  left: var(--gutter-mobile);
  letter-spacing: -0.055em;
  line-height: 0.9;
  position: absolute;
  top: 11rem;
  white-space: nowrap;
}

.about-hero__line {
  display: block;
}

.about-hero__gap {
  background-color: var(--c-ink);
}

.about-hero__gap--inline {
  display: none;
}

.about-hero__gap--block {
  bottom: 2.4rem;
  display: block;
  left: var(--gutter-mobile);
  position: absolute;
  right: var(--gutter-mobile);
  top: calc(11rem + 16vw * 2.7 + 3.2rem);
}

.about-hero__film,
.about-hero__inner,
.about-hero__shade {
  inset: 0;
  position: absolute;
}

.about-hero__film {
  visibility: hidden;
}

.about-hero__film.is-ready {
  visibility: visible;
}

.about-hero__inner {
  transform-origin: 0 0;
  will-change: transform;
}

.about-hero__shade {
  background-color: var(--c-ink);
  opacity: 0;
}

.about-hero__statement {
  bottom: 4rem;
  color: var(--c-paper);
  font-size: min(4.4rem, 11.4vw);
  font-weight: 500;
  left: var(--gutter-mobile);
  letter-spacing: -0.04em;
  line-height: 1;
  pointer-events: none;
  position: absolute;
  right: var(--gutter-mobile);
}

.about-hero__word {
  display: inline-block;
  opacity: 0;
}

@media (min-width: 1024px) {
  .about-hero__title {
    bottom: 2vw;
    font-size: min(13.4vw, 29svh);
    left: var(--gutter-desktop);
    line-height: 0.86;
    top: auto;
  }

  .about-hero__gap--inline {
    display: inline-block;
    height: 0.72em;
    margin: 0 -0.06em;
    vertical-align: -0.02em;
    width: 1.28em;
  }

  .about-hero__gap--block {
    display: none;
  }

  .about-hero__statement {
    bottom: 2.6vw;
    font-size: 6.4vw;
    left: var(--gutter-desktop);
    line-height: 0.94;
    max-width: 82vw;
    right: auto;
  }
}

/* No scrubbing: the same three things, simply one after another. */
@media (prefers-reduced-motion: reduce) {
  .about-hero,
  .about-hero__stage {
    height: auto;
    position: relative;
  }

  .about-hero__stage {
    padding: 11rem var(--gutter-mobile) 4rem;
  }

  .about-hero__title,
  .about-hero__film,
  .about-hero__statement {
    inset: auto;
    position: relative;
  }

  .about-hero__gap {
    display: none !important;
  }

  .about-hero__film {
    aspect-ratio: 16 / 9;
    margin: 3.2rem 0;
    visibility: visible;
  }

  .about-hero__statement {
    color: var(--c-ink);
  }

  .about-hero__word {
    opacity: 1;
  }
}
</style>
