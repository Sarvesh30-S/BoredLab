<script setup lang="ts">
import type { ProjectProcess } from '~/data/process'
import type { GalleryItem } from './ProcessGallery.vue'

/**
 * Pre-production process as a one-screen tabbed viewer: a chapter tab row, then a
 * meta column (left) beside a gallery stage (right) that swaps per chapter.
 */
const props = defineProps<{
  process: ProjectProcess
  code: string
}>()

const P = computed(() => props.process)
const pad = (n: number) => String(n).padStart(2, '0')

/* ---------- Tabs ---------- */
/* Always opens on the first chapter (01) on a fresh visit or refresh */
const tab = ref(P.value.chapters[0]!.id)
const tabIndex = computed(() => P.value.chapters.findIndex((c) => c.id === tab.value))
const slide = ref(0)

const setTab = (id: string, at = 0) => {
  tab.value = id
  slide.value = at
}

const tabsRef = ref<HTMLElement | null>(null)
const onTabKey = (e: KeyboardEvent) => {
  const n = P.value.chapters.length
  let i = tabIndex.value
  if (e.key === 'ArrowRight') i = (i + 1) % n
  else if (e.key === 'ArrowLeft') i = (i - 1 + n) % n
  else return
  e.preventDefault()
  setTab(P.value.chapters[i]!.id)
  nextTick(() => tabsRef.value?.querySelectorAll<HTMLElement>('[role=tab]')[i]?.focus())
}

/* ---------- Storyboard (flattened frames) ---------- */
const frames = computed(() =>
  P.value.storyboard.flatMap((scene, si) => scene.frames.map((f) => ({ ...f, scene, si }))),
)
const sceneStart = (si: number) => frames.value.findIndex((f) => f.si === si)

/* ---------- Gallery items per chapter ---------- */
const items = computed<GalleryItem[]>(() => {
  const p = P.value
  switch (tab.value) {
    case 'storyboard':
      return frames.value.map((f) => ({ kind: 'image', src: f.src, thumb: f.src, alt: `Storyboard ${f.id}`, tag: f.id }))
    case 'casting':
      return [
        {
          kind: 'lineup',
          alt: 'Casting line-up: five character options',
          thumb: p.casting.options.find((o) => o.n === p.casting.selected)!.src,
          tag: 'ALL',
          lineup: p.casting.options.map((o) => ({
            src: o.src,
            alt: `Character ${o.n}`,
            label: `Character ${o.n}`,
            selected: o.n === p.casting.selected,
          })),
        },
        ...p.casting.options.map<GalleryItem>((o) => ({ kind: 'image', fit: 'contain', src: o.src, thumb: o.src, alt: `Character ${o.n}: ${o.title}`, tag: o.n })),
        ...p.casting.sheets.map<GalleryItem>((s, i) => ({ kind: 'image', fit: 'contain', src: s.src, thumb: s.src, alt: s.caption, tag: i ? 'BODY' : 'FACE' })),
      ]
    case 'wardrobe':
      return p.wardrobe.looks.map((l) => ({ kind: 'image', fit: 'contain', src: l.src, thumb: l.src, alt: `Look ${l.n}, ${l.name}`, tag: l.n }))
    case 'locations':
      return p.locations.items.map((l) => ({
        kind: 'compare',
        alt: l.name,
        thumb: l.bloom,
        tag: l.n,
        compare: { mono: l.mono, bloom: l.bloom },
      }))
    case 'props':
      return p.props.map<GalleryItem>((pr) =>
        pr.compare
          ? { kind: 'compare', alt: pr.name, thumb: pr.compare.bloom, tag: pr.n, compare: { ...pr.compare, monoLabel: 'White', bloomLabel: 'Blush pink' } }
          : { kind: 'image', src: pr.src!, thumb: pr.src!, alt: `${pr.name} turnaround`, tag: pr.n },
      )
    case 'vertical':
      return [
        {
          kind: 'lineup',
          alt: 'Vertical concept: seven looks',
          thumb: p.vertical.looks.find((l) => l.n === p.vertical.recommended)!.src,
          tag: 'ALL',
          lineup: p.vertical.looks.map((l) => ({
            src: l.src,
            alt: `Look ${l.n}: ${l.name}`,
            label: l.n,
            selected: l.n === p.vertical.recommended,
          })),
        },
        ...p.vertical.sheets.map<GalleryItem>((s, i) => ({ kind: 'image', fit: 'contain', src: s.src, thumb: s.src, alt: s.caption, tag: i ? 'FACE' : 'BODY' })),
      ]
    default:
      return []
  }
})

/* Current item context for the meta column */
const frame = computed(() => frames.value[slide.value] ?? frames.value[0]!)
const castOption = computed(() => {
  const i = slide.value - 1
  return i >= 0 && i < P.value.casting.options.length ? P.value.casting.options[i] : null
})
const castSheet = computed(() => {
  const i = slide.value - 1 - P.value.casting.options.length
  return i >= 0 ? P.value.casting.sheets[i] : null
})
const look = computed(() => P.value.wardrobe.looks[slide.value] ?? P.value.wardrobe.looks[0]!)
const loc = computed(() => P.value.locations.items[slide.value] ?? P.value.locations.items[0]!)
const prop = computed(() => P.value.props[slide.value] ?? P.value.props[0]!)
const vSheet = computed(() => (slide.value > 0 ? P.value.vertical.sheets[slide.value - 1] : null))

/* ---------- Concept: linked hovers, 30-sec timeline, storyboard peek ---------- */
const blush = computed(() => P.value.locations.master.hex)
const headWords = computed(() => P.value.concept.line.split(' '))

const toSec = (t: string) => {
  const [m, s] = t.trim().split(':').map(Number)
  return (m ?? 0) * 60 + (s ?? 0)
}
const beats = computed(() =>
  P.value.storyboard.map((s, si) => {
    const [a = '0:0', b = '0:0'] = s.tc.split('–')
    return { si, n: s.n, title: s.title, start: toSec(a), end: toSec(b), src: s.frames[0]!.src }
  }),
)
const total = computed(() => Math.max(1, ...beats.value.map((b) => b.end)))
/* Grey → blush along the film: how far into the 30 seconds a beat sits */
const beatTint = (b: { start: number; end: number }) =>
  `color-mix(in srgb, ${blush.value} ${Math.round(((b.start + b.end) / 2 / total.value) * 100)}%, #d6d6d6)`

const hoverRule = ref<number | null>(null)
const hoverBeat = ref<number | null>(null)
const ruleScenes = (i: number) => P.value.concept.rules[i]?.scenes ?? []
const beatLit = (si: number) =>
  hoverBeat.value === si || (hoverRule.value !== null && ruleScenes(hoverRule.value).includes(P.value.storyboard[si]!.n))
const ruleLit = (i: number) =>
  hoverRule.value === i || (hoverBeat.value !== null && ruleScenes(i).includes(P.value.storyboard[hoverBeat.value]!.n))
const anyHover = computed(() => hoverRule.value !== null || hoverBeat.value !== null)

/* Storyboard frame that trails the cursor over the script list (lerped) */
const scriptRef = ref<HTMLElement | null>(null)
const peek = reactive({ x: 0, y: 0, tx: 0, ty: 0 })
const peekMouse = ref(false)
let peekRaf = 0
const peekLoop = () => {
  peek.x += (peek.tx - peek.x) * 0.2
  peek.y += (peek.ty - peek.y) * 0.2
  peekRaf = Math.abs(peek.tx - peek.x) + Math.abs(peek.ty - peek.y) > 0.4 ? requestAnimationFrame(peekLoop) : 0
}
const onScriptMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse' || !scriptRef.value) return
  const r = scriptRef.value.getBoundingClientRect()
  peek.tx = e.clientX - r.left
  peek.ty = e.clientY - r.top
  if (hoverBeat.value === null || !peekMouse.value) {
    peek.x = peek.tx
    peek.y = peek.ty
  }
  peekMouse.value = true
  if (!peekRaf) peekRaf = requestAnimationFrame(peekLoop)
}
onBeforeUnmount(() => cancelAnimationFrame(peekRaf))

const fileName = (s: string) => `TBL/${props.code}/${s.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}.PDF`
</script>

<template>
  <section id="process" class="process gutters">
    <!-- Head -->
    <header class="process__head">
      <div>
        <p class="p7 ttu fw440 process__kicker"><span class="fw300">/</span>&nbsp;How it was made</p>
        <h2 class="h2 process__title">The Process</h2>
      </div>
      <p class="p5 process__intro">{{ P.intro }}</p>
    </header>

    <!-- Tabs -->
    <div ref="tabsRef" class="process__tabs" role="tablist" aria-label="Process chapters" @keydown="onTabKey">
      <button
        v-for="(c, i) in P.chapters"
        :id="`process-tab-${c.id}`"
        :key="c.id"
        type="button"
        role="tab"
        class="process__tab"
        :class="{ 'is-active': c.id === tab }"
        :aria-selected="c.id === tab"
        :aria-controls="`process-panel`"
        :tabindex="c.id === tab ? 0 : -1"
        @click="setTab(c.id)"
      >
        <span class="process__tab-num p7 fw440">
          <span class="process__tab-dot" aria-hidden="true" />
          [ {{ pad(i + 1) }} ]
        </span>
        <span class="process__tab-label p6 ttu">{{ c.label }}</span>
      </button>
    </div>

    <!-- Panel -->
    <div
      id="process-panel"
      class="process__panel"
      role="tabpanel"
      :aria-labelledby="`process-tab-${tab}`"
    >
      <Transition name="process-swap">
        <!-- 01 Concept: text-only layout -->
        <div
          v-if="tab === 'concept'"
          key="concept"
          class="process__grid process__sheet process__concept-sheet"
          :class="{ 'is-hovering': anyHover }"
          :style="{ '--blush': blush }"
        >
          <div class="process__meta">
            <p class="p7 ttu fw440 process__file process__in" style="--i: 0">{{ fileName('Concept & Script') }}</p>
            <h3 class="h3 process__line" :aria-label="P.concept.line">
              <span
                v-for="(w, wi) in headWords"
                :key="wi"
                class="process__word"
                :class="{ 'is-blush': wi === headWords.length - 1 }"
                aria-hidden="true"
              ><span :style="{ '--i': wi }">{{ w }}</span></span>
            </h3>
            <p class="p6 process__in" style="--i: 3">{{ P.concept.overview }}</p>
            <p class="p6 process__soft process__in" style="--i: 4">{{ P.concept.why }}</p>
            <p class="p7 ttu fw440 process__soft process__in" style="--i: 5">{{ P.concept.format }}</p>
          </div>
          <div class="process__concept">
            <div>
              <p class="p7 ttu fw440 process__sub process__in" style="--i: 1">Colour rules <span class="process__soft">· hover to trace</span></p>
              <ol class="process__rows" @mouseleave="hoverRule = null">
                <li
                  v-for="(r, i) in P.concept.rules"
                  :key="r.term"
                  class="process__row process__rule process__in"
                  :class="{ 'is-lit': ruleLit(i) }"
                  :style="{ '--i': i + 2 }"
                  @mouseenter="hoverRule = i"
                >
                  <span class="p7 fw440 process__num">{{ pad(i + 1) }}</span>
                  <span class="p6"><b class="p7 ttu fw440">{{ r.term }}</b><br>{{ r.text }}</span>
                  <span v-if="r.swatch" class="process__chip" :class="`process__chip--${r.swatch}`" aria-hidden="true" />
                </li>
              </ol>
            </div>
            <div ref="scriptRef" class="process__script" @pointermove="onScriptMove" @pointerleave="peekMouse = false">
              <p class="p7 ttu fw440 process__sub process__in" style="--i: 1">Script / 30 sec <span class="process__soft">· click a beat</span></p>

              <!-- 30-second ribbon: one segment per beat, grey into blush -->
              <div class="process__ribbon process__in" style="--i: 2" aria-hidden="true">
                <span
                  v-for="b in beats"
                  :key="b.n"
                  class="process__seg"
                  :class="{ 'is-lit': beatLit(b.si) }"
                  :style="{ flexGrow: b.end - b.start, '--tint': beatTint(b), '--i': b.si }"
                  @mouseenter="hoverBeat = b.si"
                  @mouseleave="hoverBeat = null"
                  @click="setTab('storyboard', sceneStart(b.si))"
                />
              </div>

              <ol class="process__rows" @mouseleave="hoverBeat = null">
                <li v-for="(s, si) in P.storyboard" :key="s.n" class="process__in" :style="{ '--i': si + 3 }">
                  <button
                    type="button"
                    class="process__row process__row--btn"
                    :class="{ 'is-lit': beatLit(si) }"
                    @mouseenter="hoverBeat = si"
                    @focus="hoverBeat = si"
                    @blur="hoverBeat = null"
                    @click="setTab('storyboard', sceneStart(si))"
                  >
                    <span class="p7 fw440 process__tc">{{ s.tc }}</span>
                    <span class="p6 ttu">{{ s.title }}</span>
                    <span class="p7 process__arrow" aria-hidden="true">&rarr;</span>
                  </button>
                </li>
              </ol>

              <!-- Storyboard frame trailing the cursor -->
              <div
                class="process__peek"
                :class="{ 'is-on': hoverBeat !== null && peekMouse }"
                :style="{ transform: `translate3d(${peek.x}px, ${peek.y}px, 0)` }"
                aria-hidden="true"
              >
                <div class="process__peek-card">
                  <img
                    v-for="b in beats"
                    :key="b.n"
                    :src="b.src"
                    alt=""
                    decoding="async"
                    :class="{ 'is-active': hoverBeat === b.si }"
                  >
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Gallery chapters -->
        <div v-else :key="tab" class="process__grid process__sheet">
          <div class="process__meta">
            <p class="p7 ttu fw440 process__file">{{ fileName(P.chapters[tabIndex]!.label) }}</p>

            <template v-if="tab === 'storyboard'">
              <p class="p7 ttu fw440">Scene {{ frame.scene.n }} <span class="process__soft">/ {{ frame.scene.tc }}</span></p>
              <h3 class="h4">{{ frame.scene.title }}</h3>
              <p class="p6"><b class="p7 fw440">{{ frame.id }}</b>&ensp;{{ frame.text }}</p>
              <p class="p6 process__note"><span class="process__dot" aria-hidden="true" />{{ frame.scene.colour }}</p>
            </template>

            <template v-else-if="tab === 'casting'">
              <template v-if="castOption">
                <p class="p7 ttu fw440">
                  Character {{ castOption.n }}
                  <span v-if="castOption.n === P.casting.selected" class="process__pill p8">Selected lead</span>
                </p>
                <h3 class="h4">{{ castOption.title }}</h3>
                <p class="p6 process__soft">{{ castOption.traits }}</p>
              </template>
              <template v-else-if="castSheet">
                <p class="p7 ttu fw440">Character {{ P.casting.selected }} / Turnaround</p>
                <h3 class="h4">{{ castSheet.caption.split('/').pop()?.trim() }}</h3>
                <p class="p6 process__soft">Front, ¾, profiles and back, plus face angles and skin, lip and hair texture close-ups.</p>
              </template>
              <template v-else>
                <p class="p7 ttu fw440">{{ P.casting.options.length }} options / 1 lead</p>
                <h3 class="h4">Cast like a shoot.</h3>
                <p class="p6">{{ P.casting.note }}</p>
              </template>
            </template>

            <template v-else-if="tab === 'wardrobe'">
              <p class="p7 ttu fw440">Look {{ look.n }} <span class="process__soft">/ 4 final of 13</span></p>
              <h3 class="h4">{{ look.name }}</h3>
              <p class="p6">{{ look.line }} <span class="process__pill process__pill--ink p8">{{ look.mood }}</span></p>
              <ul class="process__list">
                <li v-for="pc in look.pieces" :key="pc" class="p6">{{ pc }}</li>
              </ul>
              <p class="p6 process__soft">{{ P.wardrobe.note }}</p>
            </template>

            <template v-else-if="tab === 'locations'">
              <p class="p7 ttu fw440">LOC {{ loc.n }} / {{ loc.type }} <span class="process__soft">/ {{ loc.scenes }}</span></p>
              <h3 class="h4">{{ loc.name }}</h3>
              <p class="p6">{{ loc.about }}</p>
              <ol class="process__list process__list--num">
                <li v-for="a in loc.arrival" :key="a" class="p6">{{ a }}</li>
              </ol>
              <div class="process__swatches" aria-label="Location pinks">
                <span
                  v-for="(l, i) in P.locations.items"
                  :key="l.n"
                  class="process__swatch"
                  :class="{ 'is-active': i === slide }"
                  :style="{ backgroundColor: l.hex }"
                  :title="`LOC ${l.n} ${l.hex}`"
                />
                <span class="p7 fw440">{{ loc.hex }}</span>
              </div>
              <p class="p7 ttu fw440 process__soft">Drag the plate: start state → end state</p>
            </template>

            <template v-else-if="tab === 'props'">
              <p class="p7 ttu fw440">Prop {{ prop.n }} <span class="process__soft">/ {{ prop.where }}</span></p>
              <h3 class="h4">{{ prop.name }}</h3>
              <p class="p6">{{ prop.text }}</p>
            </template>

            <template v-else-if="tab === 'vertical'">
              <p class="p7 ttu fw440">{{ P.vertical.tag }}</p>
              <h3 class="h4">{{ P.vertical.title }}</h3>
              <template v-if="vSheet">
                <p class="p7 ttu fw440">Look {{ P.vertical.recommended }} <span class="process__pill p8">Recommended</span></p>
                <p class="p6">{{ P.vertical.recommendedNote }}</p>
              </template>
              <template v-else>
                <p class="p6">{{ P.vertical.note }}</p>
                <ul class="process__list">
                  <li v-for="l in P.vertical.looks" :key="l.n" class="p6" :class="{ 'process__hl': l.n === P.vertical.recommended }">
                    {{ l.n }} {{ l.name }}<template v-if="l.n === P.vertical.recommended"> · recommended</template>
                  </li>
                </ul>
              </template>
            </template>
          </div>

          <ProcessGallery v-model="slide" class="process__stage" :items="items" :label="P.chapters[tabIndex]!.label" />
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
/* Last section before the next-project card: it closes the page */
.process {
  background-color: var(--c-paper);
  color: var(--c-ink);
  padding-bottom: 6rem;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .process {
    padding-bottom: 5.5vw;
  }
}

/* Head */
.process__head {
  border-top: 0.1rem solid currentColor;
  display: grid;
  gap: 2rem;
  padding: 1.2rem 0 4rem;
}

@media (min-width: 1024px) {
  .process__head {
    align-items: end;
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, 1fr);
    padding: 0.69444vw 0 3.7037vw;
  }

  .process__head > div {
    grid-column: 1 / span 5;
  }

  .process__intro {
    grid-column: 6 / -1;
    padding-bottom: 0.6vw;
  }
}

.process__kicker {
  padding-bottom: 1.2rem;
}

@media (min-width: 1024px) {
  .process__kicker {
    padding-bottom: 0.92593vw;
  }
}

/* Tabs */
.process__tabs {
  border-bottom: 0.1rem solid currentColor;
  border-top: 0.1rem solid currentColor;
  display: flex;
  margin: 0 calc(var(--gutter-mobile) * -1);
  overflow-x: auto;
  padding: 0 var(--gutter-mobile);
  scrollbar-width: none;
}

.process__tabs::-webkit-scrollbar {
  display: none;
}

@media (min-width: 1024px) {
  .process__tabs {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    margin: 0;
    overflow: visible;
    padding: 0;
  }
}

.process__tab {
  align-items: baseline;
  color: inherit;
  cursor: pointer;
  display: flex;
  flex: 0 0 auto;
  gap: 0.6rem;
  opacity: 0.52;
  padding: 1.2rem 1.4rem;
  position: relative;
  text-align: left;
  white-space: nowrap;
}

.process__tab::before {
  background-color: var(--c-signal);
  content: '';
  inset: 0;
  position: absolute;
  transform: scaleY(0);
  transform-origin: 50% 100%;
  z-index: 0;
}

.process__tab-num,
.process__tab-label {
  position: relative;
  z-index: 1;
}

.process__tab-num {
  align-items: center;
  display: inline-flex;
  gap: 0.35rem;
}

.process__tab-dot {
  background-color: var(--c-ink);
  border-radius: 50%;
  display: inline-block;
  height: 0.45rem;
  transform: scale(0);
  width: 0.45rem;
}

@media (min-width: 1024px) {
  .process__tab {
    border-right: 0.1rem solid rgba(11, 11, 11, 0.12);
    flex-direction: column;
    gap: 0.32vw;
    padding: 0.85vw 0.85vw 0.95vw;
    white-space: normal;
  }

  .process__tab:last-child {
    border-right: none;
  }
}

.process__tab::after {
  background-color: var(--c-ink);
  bottom: 0;
  content: '';
  height: 0.2rem;
  left: 0;
  position: absolute;
  right: 0;
  transform: scaleX(0);
  transform-origin: 0 50%;
  z-index: 1;
}

.process__tab.is-active {
  color: var(--c-ink);
  opacity: 1;
}

.process__tab.is-active::before {
  transform: scaleY(1);
}

.process__tab.is-active .process__tab-dot {
  transform: scale(1);
}

.process__tab.is-active .process__tab-label {
  font-weight: 560;
}

.process__tab:focus-visible {
  outline: 0.15rem solid var(--c-ink);
  outline-offset: -0.15rem;
}

@media (hover: hover) {
  .process__tab:not(.is-active):hover {
    background-color: rgba(11, 11, 11, 0.04);
    opacity: 1;
  }

  .process__tab:not(.is-active):hover::after {
    transform: scaleX(1);
  }

  .process__tab:not(.is-active):hover .process__tab-label {
    transform: translateX(0.25rem);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .process__tab {
    transition: opacity 0.3s var(--ease-expo-out), color 0.3s var(--ease-expo-out), background-color 0.3s var(--ease-expo-out);
  }

  .process__tab::before {
    transition: transform 0.5s var(--ease-expo-out);
  }

  .process__tab::after {
    transition: transform 0.45s var(--ease-expo-out);
  }

  .process__tab-dot,
  .process__tab-label {
    transition: transform 0.45s var(--ease-expo-out);
  }
}

/*
 * Panel: a stack of paper sheets. Both sheets share one grid cell, so during a
 * swap the incoming sheet lies on top of the outgoing one and the panel keeps
 * the taller of the two heights. The dim backdrop only shows while they move.
 */
.process__panel {
  background-color: var(--c-dim);
  display: grid;
  grid-template-rows: 1fr;
  overflow: hidden;
}

@media (min-width: 1024px) {
  .process__panel {
    min-height: 28vw;
  }
}

.process__sheet {
  background-color: var(--c-paper);
  grid-area: 1 / 1;
  padding-top: 2.4rem;
}

@media (min-width: 1024px) {
  .process__sheet {
    padding-top: 1.85185vw;
  }
}

.process__grid {
  display: grid;
  gap: 2.4rem;
  grid-template-columns: minmax(0, 1fr);
}

/* Grid children must not grow to the thumbnail rail's full width */
.process__grid > * {
  min-width: 0;
}

@media (min-width: 1024px) {
  .process__grid {
    align-items: start;
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, minmax(0, 1fr));
  }

  /* Gallery chapters: a slim caption column and a 7-column stage */
  .process__meta {
    grid-column: 1 / span 2;
    padding-right: 0.92593vw;
  }

  .process__stage {
    grid-column: 3 / -1;
  }

  /* Concept keeps the wider text column */
  .process__concept-sheet .process__meta {
    grid-column: 1 / span 3;
    padding-right: 1.5vw;
  }

  .process__concept {
    grid-column: 4 / -1;
  }
}

/* Mobile: visual first, text below */
@media (max-width: 1023px) {
  .process__stage {
    order: -1;
  }
}

.process__meta {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

@media (min-width: 1024px) {
  .process__meta {
    gap: 0.92593vw;
  }
}

.process__file,
.process__soft {
  opacity: 0.45;
}

.process__line {
  padding-bottom: 0.4rem;
}

.process__note {
  border-top: 0.1rem solid var(--c-dim);
  padding-top: 1.2rem;
}

@media (min-width: 1024px) {
  .process__note {
    padding-top: 0.92593vw;
  }
}

.process__dot {
  background-color: var(--c-signal);
  border-radius: 50%;
  display: inline-block;
  height: 0.7rem;
  margin-right: 0.8rem;
  transform: translateY(-0.1rem);
  width: 0.7rem;
}

@media (min-width: 1024px) {
  .process__dot {
    height: 0.46296vw;
    margin-right: 0.46296vw;
    width: 0.46296vw;
  }
}

.process__pill {
  background-color: var(--c-signal);
  border-radius: 2rem;
  color: var(--c-paper);
  display: inline-block;
  margin-left: 0.6rem;
  padding: 0.1rem 0.6rem;
  vertical-align: middle;
}

.process__pill--ink {
  background-color: var(--c-ink);
}

.process__hl {
  color: var(--c-signal);
}

/* Lists */
.process__list li {
  padding-left: 1.4rem;
  position: relative;
}

.process__list li::before {
  content: '–';
  left: 0;
  position: absolute;
}

.process__list--num {
  counter-reset: n;
}

.process__list--num li {
  counter-increment: n;
  padding-left: 2.4rem;
}

.process__list--num li::before {
  content: counter(n, decimal-leading-zero);
  font-size: 0.75em;
  top: 0.25em;
}

@media (min-width: 1024px) {
  .process__list li {
    padding-left: 1.15741vw;
  }

  .process__list--num li {
    padding-left: 1.85185vw;
  }
}

/* Swatches */
.process__swatches {
  align-items: center;
  display: flex;
  gap: 0.4rem;
}

.process__swatch {
  border-radius: 50%;
  height: 1.6rem;
  width: 1.6rem;
}

.process__swatch.is-active {
  outline: 0.15rem solid var(--c-ink);
  outline-offset: 0.2rem;
}

.process__swatches .p7 {
  margin-left: 0.6rem;
}

@media (min-width: 1024px) {
  .process__swatches {
    gap: 0.34722vw;
  }

  .process__swatch {
    height: 1.15741vw;
    width: 1.15741vw;
  }
}

/* Concept panel */
.process__concept {
  display: grid;
  gap: 3.2rem;
}

@media (min-width: 768px) {
  .process__concept {
    gap: 1.6rem;
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .process__concept {
    gap: var(--gutter-desktop);
  }
}

.process__sub {
  padding-bottom: 0.8rem;
}

@media (min-width: 1024px) {
  .process__sub {
    padding-bottom: 0.46296vw;
  }
}

.process__row {
  border-top: 0.1rem solid currentColor;
  column-gap: 1.2rem;
  display: grid;
  grid-template-columns: 3rem 1fr;
  padding: 0.9rem 0;
}

.process__rows > li:last-child .process__row,
.process__rows > li.process__row:last-child {
  border-bottom: 0.1rem solid currentColor;
}

.process__row--btn {
  align-items: baseline;
  color: inherit;
  grid-template-columns: 9.6rem 1fr auto;
  text-align: left;
  width: 100%;
}

@media (min-width: 1024px) {
  .process__row {
    column-gap: 0.69444vw;
    grid-template-columns: 2.2vw 1fr;
    padding: 0.52083vw 0;
  }

  .process__row--btn {
    grid-template-columns: 7vw 1fr auto;
    padding-left: 0.34722vw;
    padding-right: 0.34722vw;
  }
}

/* ---------- Concept: effects ---------- */

/* Timecodes stay on one line */
.process__tc {
  white-space: nowrap;
}

@media (min-width: 1024px) {
  .process__row--btn {
    grid-template-columns: 8.4vw 1fr auto;
  }
}

/* Headline: words rise out of a mask; the last word gets a blush highlighter */
.process__word {
  display: inline-block;
  margin-right: 0.24em;
  overflow: hidden;
  padding-bottom: 0.06em;
  vertical-align: top;
}

.process__word > span {
  display: inline-block;
}

.process__word.is-blush {
  isolation: isolate;
  position: relative;
}

.process__word.is-blush::before {
  background-color: var(--blush);
  bottom: 0.14em;
  content: '';
  height: 0.34em;
  left: -0.04em;
  position: absolute;
  right: -0.04em;
  transform-origin: left center;
  z-index: -1;
}

@media (hover: hover) {
  .process__line:hover .process__word.is-blush::before {
    height: 0.92em;
  }
}

/* Rows: the swept fill sits under the content */
.process__rule,
.process__row--btn {
  isolation: isolate;
  position: relative;
}

.process__rule::before,
.process__row--btn::before {
  content: '';
  inset: 0;
  position: absolute;
  transform: scaleX(0);
  transform-origin: left center;
  z-index: -1;
}

.process__rule {
  grid-template-columns: 3rem 1fr auto;
}

@media (min-width: 1024px) {
  .process__rule {
    grid-template-columns: 2.2vw 1fr auto;
    padding-right: 0.34722vw;
  }
}

.process__rule::before {
  background-color: color-mix(in srgb, var(--blush) 55%, transparent);
}

.process__rule.is-lit::before,
.process__row--btn.is-lit::before {
  transform: scaleX(1);
}

.process__rule.is-lit .process__num {
  color: var(--c-signal);
}

.process__row--btn::before {
  background-color: var(--c-signal);
}

.process__row--btn.is-lit {
  color: var(--c-paper);
}

.process__row--btn.is-lit .process__arrow {
  transform: translateX(0.3rem);
}

/* While anything is traced, the unrelated rows step back */
.process__concept-sheet.is-hovering .process__rule:not(.is-lit),
.process__concept-sheet.is-hovering .process__row--btn:not(.is-lit) {
  opacity: 0.38;
}

/* Colour chips for the five rules */
.process__chip {
  align-self: center;
  background-color: #d6d6d6;
  border: 0.1rem solid currentColor;
  height: 1.6rem;
  position: relative;
  width: 1.6rem;
}

@media (min-width: 1024px) {
  .process__chip {
    height: 1.15741vw;
    width: 1.15741vw;
  }
}

.process__chip--pink {
  background-color: var(--blush);
}

.process__chip--half {
  background: linear-gradient(90deg, var(--blush) 50%, #d6d6d6 50%);
}

.process__chip--pass {
  background: linear-gradient(135deg, var(--blush) 50%, #d6d6d6 50%);
}

.process__chip--dot::after {
  background-color: var(--c-signal);
  border-radius: 50%;
  content: '';
  height: 40%;
  left: 30%;
  position: absolute;
  top: 30%;
  width: 40%;
}

/* 30-second ribbon */
.process__ribbon {
  display: flex;
  gap: 0.2rem;
  height: 1.2rem;
  margin-bottom: 0.8rem;
}

@media (min-width: 1024px) {
  .process__ribbon {
    gap: 0.11574vw;
    height: 0.69444vw;
    margin-bottom: 0.46296vw;
  }
}

.process__seg {
  background-color: var(--tint);
  cursor: pointer;
  flex-basis: 0;
  transform-origin: bottom center;
}

.process__seg.is-lit {
  background-color: var(--c-signal);
  transform: scaleY(1.9);
}

/* Storyboard peek */
.process__script {
  position: relative;
}

.process__peek {
  display: none;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  z-index: 5;
}

@media (hover: hover) and (min-width: 1024px) {
  .process__peek {
    display: block;
  }
}

/* Frameless: the frame itself wipes open from the bottom, no border or tilt */
.process__peek-card {
  aspect-ratio: 16 / 9;
  clip-path: inset(100% 0 0 0);
  position: absolute;
  right: 1.6vw;
  top: 0;
  transform: translateY(-50%);
  width: 15vw;
}

.process__peek.is-on .process__peek-card {
  clip-path: inset(0 0 0 0);
}

.process__peek-card img {
  height: 100%;
  inset: 0;
  object-fit: cover;
  opacity: 0;
  position: absolute;
  width: 100%;
}

.process__peek-card img.is-active {
  opacity: 1;
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .process__rule::before,
  .process__row--btn::before {
    transition: transform 0.55s var(--ease-expo-out);
  }

  .process__rule,
  .process__row--btn,
  .process__num,
  .process__arrow {
    transition: color 0.3s var(--ease-expo-out), opacity 0.4s var(--ease-expo-out), transform 0.4s var(--ease-expo-out);
  }

  .process__seg {
    transition: transform 0.4s var(--ease-expo-out), background-color 0.3s var(--ease-expo-out);
  }

  .process__peek-card {
    transition: clip-path 0.6s var(--ease-expo-out);
  }

  .process__peek-card img {
    transition: opacity 0.25s linear;
  }

  .process__word.is-blush::before {
    transition: height 0.5s var(--ease-expo-out);
  }
}

/* Entrance: runs each time the Concept sheet is laid down */
@media (prefers-reduced-motion: no-preference) {
  .process__word > span {
    animation: process-word 0.9s var(--ease-expo-out) backwards;
    animation-delay: calc(0.45s + var(--i) * 0.05s);
  }

  .process__in {
    animation: process-rise 0.8s var(--ease-expo-out) backwards;
    animation-delay: calc(0.5s + var(--i) * 0.05s);
  }

  .process__word.is-blush::before {
    animation: process-blush 0.9s var(--ease-expo-out) 1.15s backwards;
  }

  .process__seg {
    animation: process-grow 0.7s var(--ease-expo-out) backwards;
    animation-delay: calc(0.7s + var(--i, 0) * 0.04s);
  }
}

@keyframes process-word {
  from { transform: translateY(105%); }
}

@keyframes process-rise {
  from { opacity: 0; transform: translateY(1.2rem); }
}

@keyframes process-blush {
  from { transform: scaleX(0); }
}

@keyframes process-grow {
  from { transform: scaleY(0); }
}

/* Tab swap: the same rotated-sheet move as the route transition */
@media (prefers-reduced-motion: no-preference) {
  .process-swap-enter-active {
    transform-origin: top right;
    transition: transform 0.8s var(--ease-page);
    z-index: 2;
  }

  .process-swap-enter-from {
    transform: translate(-10%, 105%) rotate(-4deg);
  }

  .process-swap-leave-active {
    pointer-events: none;
    transform-origin: center top;
    transition: transform 0.78s var(--ease-page), opacity 0.78s var(--ease-page);
    z-index: 1;
  }

  .process-swap-leave-to {
    opacity: 0.6;
    transform: translateY(-25%) rotate(4deg);
  }
}
</style>
