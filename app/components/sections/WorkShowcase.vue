<script setup lang="ts">
/**
 * Our Work: a "contact sheet" of every film.
 *
 * Two large 16:9 frames per row (one on phones). Vertical films sit whole in
 * the centre of their frame, over a blurred copy of their own still. The sheet
 * ends with a "your film here" card. Films rest on their still and play on
 * hover (in view on touch screens); yellow viewfinder brackets frame the
 * active one.
 */
import { PROJECTS, type ProjectCaseStudy } from '~/data/projects'
import { findFilm } from '~/data/work-films'
import { getMediaSlot } from '~/data/media-manifest'

interface Tile {
  p: ProjectCaseStudy
  ratio: number
  portrait: boolean
  poster: string | null
  index: string
  category: string
  films: number
}

const pad = (n: number) => String(n).padStart(2, '0')
const shortCategory = (c: string) => c.replace(/^AI\s+/i, '')

const tiles: Tile[] = PROJECTS.map((p, i) => {
  const film = findFilm(p.films[0]!)
  return {
    p,
    ratio: film ? film.width / film.height : 16 / 9,
    portrait: !!film && film.width < film.height,
    poster: getMediaSlot(p.videoSlotId).poster ?? null,
    index: pad(i + 1),
    category: shortCategory(p.category),
    films: p.films.length,
  }
})
const total = pad(tiles.length)
const nextIndex = pad(tiles.length + 1)

/* ── Playback ───────────────────────────────────────────────────────────── */
const isTouch = ref(false)
const playing = ref<string | null>(null)
const play = (slug: string | null) => {
  if (!isTouch.value) playing.value = slug
}

const rootRef = ref<HTMLElement | null>(null)
const nuxtApp = useNuxtApp()
const { reducedMotion } = useReducedMotion()

/* ── Setup ──────────────────────────────────────────────────────────────── */
let cleanup: (() => void) | null = null

onMounted(async () => {
  const touchMq = window.matchMedia('(hover: none)')
  const sync = () => {
    isTouch.value = touchMq.matches
  }
  sync()
  touchMq.addEventListener('change', sync)
  cleanup = () => touchMq.removeEventListener('change', sync)

  const gsap = nuxtApp.$gsap as typeof import('gsap').default | undefined
  if (!gsap) return
  // Entrance: the title rises, the sheet's frames wipe up row by row.
  if (!reducedMotion.value && rootRef.value) {
    await nextTick()
    const root = rootRef.value
    gsap.fromTo(
      root.querySelectorAll('.ws-head > *'),
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 1, ease: 'expoOut', stagger: 0.06 },
    )
    const ScrollTrigger = nuxtApp.$ScrollTrigger as
      | { batch: (t: Element[], v: Record<string, unknown>) => unknown }
      | undefined
    const frames = [...root.querySelectorAll('.ws-tile__media, .ws-end__card')]
    gsap.set(frames, { clipPath: 'inset(100% 0% 0% 0%)' })
    ScrollTrigger?.batch(frames, {
      start: 'top 94%',
      once: true,
      onEnter: (batch: Element[]) =>
        gsap.to(batch, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.1,
          ease: 'expoOut',
          stagger: 0.08,
          clearProps: 'clipPath',
        }),
    })
  }
})

onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <section ref="rootRef" class="ws">
    <!-- Title -->
    <header class="ws-head grid">
      <p class="ws-head__label section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;Our work</p>
      <h1 class="ws-head__title h1">
        All
      </h1>
    </header>

    <!-- Contact sheet -->
    <div class="ws-sheet-wrap gutters">
      <div class="ws-sheet">
        <NuxtLink
          v-for="t in tiles"
          :key="t.p.slug"
          :to="`/work/${t.p.slug}`"
          class="ws-tile"
          :class="{ 'ws-tile--on': playing === t.p.slug }"
          :data-flip-id="t.p.slug"
          data-cursor="View project"
          :aria-label="`${t.p.title}, ${t.p.category}, ${t.p.year}`"
          @pointerenter="(e: PointerEvent) => e.pointerType === 'mouse' && play(t.p.slug)"
          @pointerleave="(e: PointerEvent) => e.pointerType === 'mouse' && play(null)"
          @focus="play(t.p.slug)"
          @blur="play(null)"
        >
          <figure class="ws-tile__media bg-loading">
            <!-- Vertical films: shown whole, over a blurred copy of their still -->
            <span
              v-if="t.portrait && t.poster"
              class="ws-tile__backdrop"
              :style="{ backgroundImage: `url(${t.poster})` }"
              aria-hidden="true"
            />
            <MediaSlot
              :slot-id="t.p.videoSlotId"
              :fit="t.portrait ? 'contain' : undefined"
              :autoplay="playing === t.p.slug"
              :autoplay-in-view="isTouch"
              :loop="true"
              :muted="true"
              :preview="true"
            />
            <!-- Some films open on black, so a resting tile shows its still -->
            <img
              v-if="!isTouch && t.poster"
              class="ws-tile__still"
              :class="{ 'ws-tile__still--whole': t.portrait }"
              :src="t.poster"
              alt=""
              loading="lazy"
              decoding="async"
            >
            <span class="ws-vf" aria-hidden="true"><i /><i /><i /><i /></span>
            <span class="ws-tile__time p7 fw440" aria-hidden="true">{{ t.p.duration }}</span>
          </figure>
          <div class="ws-tile__meta" aria-hidden="true">
            <p class="ws-tile__line p7 ttu fw440">
              <span><span class="fw300">{{ t.index }}</span>&ensp;/&ensp;{{ t.category }}</span>
              <span class="ws-tile__films">{{ t.films > 1 ? `${t.films} films` : '1 film' }}</span>
            </p>
            <p class="ws-tile__title p5">
              <span class="roll" :data-label="t.p.title"><span class="roll__text">{{ t.p.title }}</span></span>
            </p>
          </div>
        </NuxtLink>

        <NuxtLink to="/#contact" class="ws-end" data-flip-id="ws-end" data-cursor="Let’s talk">
          <span class="ws-end__card">
            <span class="p7 ttu fw440"><span class="fw300">{{ nextIndex }}</span>&ensp;/&ensp;Next on the sheet</span>
            <span class="ws-end__title">Your film here.</span>
            <span class="ws-end__cta p7 ttu fw440">
              Start a project
              <svg viewBox="0 0 22 19" fill="currentColor" aria-hidden="true">
                <path d="M11.392 16.88 18.624 9.616 11.36 2.384 13.056.624l8.992 8.992-8.96 8.992zM1.568 8.304h18.4v2.656h-18.4z" />
              </svg>
            </span>
          </span>
          <span class="ws-tile__meta" aria-hidden="true">
            <span class="ws-tile__line p7 ttu fw440"><span>Your brand</span><span>2027</span></span>
          </span>
        </NuxtLink>
      </div>
    </div>

  </section>
</template>

<style scoped>
.ws {
  color: var(--c-ink);
  padding-bottom: 8rem;
  padding-top: 11rem;
  position: relative;
}

@media (min-width: 1024px) {
  .ws {
    padding-bottom: 9vw;
    padding-top: 8.5vw;
  }
}

/* ── Title ───────────────────────────────────────────────────────────────── */
.ws-head {
  align-items: end;
  margin-bottom: 4rem;
  row-gap: 1.6rem;
}

@media (min-width: 1024px) {
  .ws-head {
    margin-bottom: 4.2vw;
  }
}

.ws-head__label {
  grid-column: 1 / -1;
}

.ws-head__title {
  grid-column: 1 / -1;
  margin: 0;
  white-space: nowrap;
}

.ws-head__count {
  display: inline-block;
  letter-spacing: 0;
  margin-left: 0.2em;
  vertical-align: top;
}

.ws-head__intro {
  grid-column: 1 / -1;
  max-width: 34ch;
}

@media (min-width: 1024px) {
  .ws-head__title {
    grid-column: 1 / 7;
  }

  .ws-head__intro {
    grid-column: 7 / -1;
    padding-bottom: 1.2vw;
  }
}

/* Roll-up label (same motion as the header nav). */
.roll {
  display: inline-block;
  overflow: hidden;
  position: relative;
  vertical-align: top;
}

.roll__text {
  display: inline-block;
  transition: transform 0.5s var(--ease-expo-out);
}

.roll::after {
  content: attr(data-label);
  left: 0;
  position: absolute;
  top: 0;
  transform: translateY(105%);
  transition: transform 0.5s var(--ease-expo-out);
  white-space: nowrap;
}

.ws-tile:hover .roll__text,
.ws-tile:focus-visible .roll__text {
  transform: translateY(-105%);
}

.ws-tile:hover .roll::after,
.ws-tile:focus-visible .roll::after {
  transform: translateY(0);
}

/* ── Contact sheet ───────────────────────────────────────────────────────── */
.ws-sheet {
  display: grid;
  gap: 2.4rem 0.8rem;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .ws-sheet {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .ws-sheet {
    gap: 2.4vw 1.1vw;
  }
}

.ws-tile,
.ws-end {
  color: inherit;
  display: block;
  min-width: 0;
  text-decoration: none;
}

.ws-tile__media {
  aspect-ratio: 16 / 9;
  background-color: var(--c-ink);
  margin: 0;
  overflow: hidden;
  position: relative;
  transition:
    filter 0.6s var(--ease-expo-out),
    opacity 0.6s var(--ease-expo-out);
  width: 100%;
}

.ws-tile__media :deep(.media-slot) {
  transition: transform 1.2s var(--ease-expo-out);
}

/* Loupe: the hovered film plays in colour, the rest of the sheet steps back. */
@media (hover: hover) {
  .ws-sheet:has(.ws-tile:hover) .ws-tile:not(:hover) .ws-tile__media,
  .ws-sheet:has(.ws-tile:hover) .ws-end__card {
    filter: grayscale(1);
    opacity: 0.55;
  }

  .ws-tile:hover .ws-tile__media :deep(.media-slot) {
    transform: scale(1.03);
  }
}

.ws-tile__backdrop {
  background-position: center;
  background-size: cover;
  filter: blur(28px) brightness(0.7);
  inset: -10%;
  position: absolute;
}

.ws-tile__time {
  background-color: var(--c-paper);
  color: var(--c-ink);
  line-height: 1;
  padding: 0.45em 0.6em;
  position: absolute;
  right: 0.8rem;
  top: 0.8rem;
  transition: background-color 0.4s var(--ease-expo-out);
  z-index: 3;
}

@media (min-width: 1024px) {
  .ws-tile__time {
    right: 0.7vw;
    top: 0.7vw;
  }
}

.ws-tile--on .ws-tile__time,
.ws-tile:focus-visible .ws-tile__time {
  background-color: var(--c-signal);
}

/* Viewfinder brackets */
.ws-vf {
  --vf: clamp(1.4rem, 1.6vw, 2.8rem);
  --vf-in: clamp(0.8rem, 0.9vw, 1.6rem);
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 2;
}

.ws-vf i {
  border-color: var(--c-signal);
  border-style: solid;
  border-width: 0;
  height: var(--vf);
  opacity: 0;
  position: absolute;
  transition:
    opacity 0.35s var(--ease-expo-out),
    transform 0.6s var(--ease-expo-out);
  width: var(--vf);
}

.ws-vf i:nth-child(1) {
  border-left-width: 2px;
  border-top-width: 2px;
  left: var(--vf-in);
  top: var(--vf-in);
  transform: translate(-1.2rem, -1.2rem);
}

.ws-vf i:nth-child(2) {
  border-right-width: 2px;
  border-top-width: 2px;
  right: var(--vf-in);
  top: var(--vf-in);
  transform: translate(1.2rem, -1.2rem);
}

.ws-vf i:nth-child(3) {
  border-bottom-width: 2px;
  border-left-width: 2px;
  bottom: var(--vf-in);
  left: var(--vf-in);
  transform: translate(-1.2rem, 1.2rem);
}

.ws-vf i:nth-child(4) {
  border-bottom-width: 2px;
  border-right-width: 2px;
  bottom: var(--vf-in);
  right: var(--vf-in);
  transform: translate(1.2rem, 1.2rem);
}

/* The time chip sits inside the top-right bracket's corner. */
.ws-tile .ws-vf i:nth-child(2) {
  display: none;
}

.ws-tile--on .ws-vf i,
.ws-tile:focus-visible .ws-vf i {
  opacity: 1;
  transform: none;
}

/* Caption under each frame */
.ws-tile__meta {
  display: block;
  padding-top: 0.8rem;
}

@media (min-width: 1024px) {
  .ws-tile__meta {
    padding-top: 0.7vw;
  }
}

.ws-tile__line {
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  margin: 0;
  opacity: 0.6;
  white-space: nowrap;
}

.ws-tile__line > span:first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ws-tile__title {
  margin: 0.2rem 0 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}


/* End card: the next frame on the sheet is the visitor's. */
.ws-end__card {
  background-color: var(--c-signal);
  color: var(--c-ink);
  aspect-ratio: 16 / 9;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.2rem;
  transition:
    filter 0.6s var(--ease-expo-out),
    opacity 0.6s var(--ease-expo-out);
}

@media (min-width: 1024px) {
  .ws-end__card {
    padding: 1.1vw;
  }
}

.ws-end__title {
  font-size: clamp(2.6rem, 3.4vw, 6.4rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 0.9;
}

.ws-end__cta {
  align-items: center;
  display: inline-flex;
  gap: 0.6em;
}

.ws-end__cta svg {
  height: 0.9em;
  transition: transform 0.5s var(--ease-expo-out);
  width: auto;
}

.ws-end:hover .ws-end__cta svg,
.ws-end:focus-visible .ws-end__cta svg {
  transform: translateX(0.4em);
}

.ws-end .ws-tile__meta {
  visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .ws * {
    transition-duration: 0.01ms !important;
  }
}

/* The project name leads, its details follow. */
.ws-tile__title {
  font-size: 2.2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

@media (min-width: 1024px) {
  .ws-tile__title {
    font-size: 1.6vw;
  }
}

.ws-tile__media :deep(.media-slot) {
  isolation: isolate; /* keeps the film's own layers under the still */
}

.ws-tile__still {
  height: 100%;
  inset: 0;
  object-fit: cover;
  pointer-events: none;
  position: absolute;
  transition: opacity 0.35s var(--ease-expo-out);
  width: 100%;
  z-index: 1;
}

.ws-tile__still--whole {
  object-fit: contain;
}

.ws-tile--on .ws-tile__still {
  opacity: 0;
}

/* Touch screens play each film in view, so nothing may cover it. */
@media (hover: none) {
  .ws-tile__still {
    display: none;
  }
}
</style>
