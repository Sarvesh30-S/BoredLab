<script setup lang="ts">
import type { ProjectProcess } from '~/data/process'

const props = defineProps<{
  process: ProjectProcess
  code: string
}>()

const rootRef = ref<HTMLElement | null>(null)
const { scrollTo } = useLenis()

const pad = (n: number) => String(n).padStart(2, '0')
const chapterNo = (id: string) => pad(props.process.chapters.findIndex((c) => c.id === id) + 1)
const fileName = (s: string) => `TBL/${props.code}/${s.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`

const goTo = (id: string) => scrollTo(`#process-${id}`, { duration: 1.4, offset: -40 })

/* Wardrobe: tabbed look switcher */
const activeLook = ref(0)
const look = computed(() => props.process.wardrobe.looks[activeLook.value]!)

/* Vertical concept: draggable look strip */
const stripRef = ref<HTMLElement | null>(null)
const stripInnerRef = ref<HTMLElement | null>(null)
const stripX = ref(0)
const stripDragging = ref(false)
let dragStartX = 0
let dragStartOffset = 0
const clampStrip = (v: number) => {
  if (!stripRef.value || !stripInnerRef.value) return v
  const min = Math.min(0, stripRef.value.clientWidth - stripInnerRef.value.scrollWidth)
  return Math.max(min, Math.min(0, v))
}
const onStripDown = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return // touch scrolls natively
  stripDragging.value = true
  dragStartX = e.clientX
  dragStartOffset = stripX.value
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
}
const onStripMove = (e: PointerEvent) => {
  if (stripDragging.value) stripX.value = clampStrip(dragStartOffset + e.clientX - dragStartX)
}
const onStripUp = (e: PointerEvent) => {
  if (!stripDragging.value) return
  stripDragging.value = false
  ;(e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId)
}

/* Reveal-on-scroll for blocks marked data-reveal */
useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    const items = rootRef.value?.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!items?.length) return
    gsap.set(items, { autoAlpha: 0, y: 40 })
    ScrollTrigger.batch(items, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
    })
  },
  { scope: rootRef },
)
</script>

<template>
  <div ref="rootRef" class="process">
    <!-- Chapter opener -->
    <section class="process-head gutters">
      <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;How it was made</p>
      <h2 class="h1 process-head__title" data-reveal>The Process</h2>
      <div class="process-head__grid">
        <p class="p2 process-head__intro" data-reveal>{{ process.intro }}</p>
        <ol class="process-index" data-reveal>
          <li v-for="(c, i) in process.chapters" :key="c.id">
            <a :href="`#process-${c.id}`" class="process-index__link" @click.prevent="goTo(c.id)">
              <span class="p7 fw440">[ {{ pad(i + 1) }} ]</span>
              <span class="p4 ttu process-index__label">{{ c.label }}</span>
              <span class="p7 ttu fw440 process-index__file">{{ fileName(c.label) }}.PDF</span>
            </a>
          </li>
        </ol>
      </div>
    </section>

    <!-- 01 Concept & Script -->
    <section id="process-concept" class="process-chapter gutters">
      <header class="process-chapter__head">
        <span class="p7 fw440">[ {{ chapterNo('concept') }} ]</span>
        <span class="p7 ttu fw440">Concept &amp; Script</span>
        <span class="p7 ttu fw440 process-chapter__meta">{{ process.concept.format }}</span>
      </header>

      <p class="p7 ttu fw440 process-kicker">Concept 01 / {{ process.concept.title }}</p>
      <h3 class="h2 h2--s process-concept__line" data-reveal>{{ process.concept.line }}</h3>

      <div class="process-split">
        <p class="p7 ttu fw440 process-split__label">The idea</p>
        <div class="process-split__body">
          <p class="p2" data-reveal>{{ process.concept.overview }}</p>
          <p class="p5 process-copy" data-reveal>{{ process.concept.idea }}</p>
          <p class="p5 process-copy" data-reveal>{{ process.concept.why }}</p>
        </div>
      </div>

      <div class="process-split">
        <p class="p7 ttu fw440 process-split__label">Colour rules</p>
        <ol class="process-rules process-split__body">
          <li v-for="(r, i) in process.concept.rules" :key="r.term" class="process-rules__row" data-reveal>
            <span class="p7 fw440">{{ pad(i + 1) }}</span>
            <span class="p7 ttu fw440">{{ r.term }}</span>
            <span class="p4">{{ r.text }}</span>
          </li>
        </ol>
      </div>

      <div class="process-split">
        <p class="p7 ttu fw440 process-split__label">Script / 30 sec</p>
        <ol class="process-script process-split__body">
          <li v-for="s in process.storyboard" :key="s.n" class="process-script__row" data-reveal>
            <span class="p7 fw440 process-script__tc">{{ s.tc }}</span>
            <span class="p4 ttu">{{ s.title }}</span>
            <span class="p6 process-script__colour">{{ s.colour }}</span>
          </li>
        </ol>
      </div>
    </section>

    <!-- 02 Storyboard -->
    <section id="process-storyboard" class="process-chapter gutters">
      <header class="process-chapter__head">
        <span class="p7 fw440">[ {{ chapterNo('storyboard') }} ]</span>
        <span class="p7 ttu fw440">Storyboard</span>
        <span class="p7 ttu fw440 process-chapter__meta">{{ process.storyboard.length }} scenes</span>
      </header>
      <h3 class="h2 h2--s process-chapter__title" data-reveal>Drawn before it was generated.</h3>

      <article v-for="s in process.storyboard" :key="s.n" class="process-scene">
        <div class="process-scene__meta">
          <p class="p7 ttu fw440">Scene {{ s.n }} <span class="process-scene__tc">/ {{ s.tc }}</span></p>
          <h4 class="h4 process-scene__title">{{ s.title }}</h4>
          <p class="p6 process-scene__colour"><span class="process-dot" aria-hidden="true" />{{ s.colour }}</p>
        </div>
        <div class="process-scene__frames" :class="{ 'process-scene__frames--single': s.frames.length === 1 }">
          <figure v-for="f in s.frames" :key="f.id" class="process-frame" data-reveal>
            <div class="process-frame__img">
              <img :src="f.src" :alt="`Storyboard ${f.id}: ${f.text}`" loading="lazy" decoding="async">
              <span class="process-frame__id p8 ttu fw440">{{ f.id }}</span>
            </div>
            <figcaption class="p6">{{ f.text }}</figcaption>
          </figure>
        </div>
      </article>
    </section>

    <!-- 03 Casting -->
    <section id="process-casting" class="process-chapter gutters">
      <header class="process-chapter__head">
        <span class="p7 fw440">[ {{ chapterNo('casting') }} ]</span>
        <span class="p7 ttu fw440">Casting</span>
        <span class="p7 ttu fw440 process-chapter__meta">{{ process.casting.options.length }} options / 1 lead</span>
      </header>
      <h3 class="h2 h2--s process-chapter__title" data-reveal>Cast like a shoot.</h3>
      <p class="p5 process-copy process-lede" data-reveal>{{ process.casting.note }}</p>

      <ul class="process-cast">
        <li
          v-for="c in process.casting.options"
          :key="c.n"
          class="process-cast__item"
          :class="{ 'is-selected': c.n === process.casting.selected }"
          data-reveal
        >
          <div class="process-cast__img">
            <img :src="c.src" :alt="`Character ${c.n}: ${c.title}`" loading="lazy" decoding="async">
            <span v-if="c.n === process.casting.selected" class="process-pill p8 ttu fw440">Selected lead</span>
          </div>
          <p class="p7 ttu fw440 process-cast__n">Character {{ c.n }}</p>
          <p class="p6 process-cast__title">{{ c.title }}</p>
          <p class="p7 process-cast__traits">{{ c.traits }}</p>
        </li>
      </ul>

      <figure v-for="sh in process.casting.sheets" :key="sh.src" class="process-sheet" data-reveal>
        <img :src="sh.src" :alt="sh.caption" loading="lazy" decoding="async">
        <figcaption class="process-sheet__cap p7 ttu fw440">
          <span>{{ sh.caption }}</span><span>{{ fileName(sh.caption) }}.JPG</span>
        </figcaption>
      </figure>
    </section>

    <!-- 04 Wardrobe -->
    <section id="process-wardrobe" class="process-chapter gutters">
      <header class="process-chapter__head">
        <span class="p7 fw440">[ {{ chapterNo('wardrobe') }} ]</span>
        <span class="p7 ttu fw440">Wardrobe</span>
        <span class="p7 ttu fw440 process-chapter__meta">4 final looks / 13 developed</span>
      </header>
      <h3 class="h2 h2--s process-chapter__title" data-reveal>Dressed in the brand’s pink.</h3>
      <p class="p5 process-copy process-lede" data-reveal>{{ process.wardrobe.note }}</p>

      <div class="process-wardrobe" data-reveal>
        <div class="process-wardrobe__side">
          <ul class="process-wardrobe__tabs" role="tablist" aria-label="Final looks">
            <li v-for="(l, i) in process.wardrobe.looks" :key="l.n">
              <button
                type="button"
                role="tab"
                class="process-wardrobe__tab"
                :class="{ 'is-active': i === activeLook }"
                :aria-selected="i === activeLook"
                @click="activeLook = i"
              >
                <span class="p7 fw440">Look {{ l.n }}</span>
                <span class="p3">{{ l.name }}</span>
              </button>
            </li>
          </ul>
          <Transition name="process-fade" mode="out-in">
            <div :key="look.n" class="process-wardrobe__detail">
              <span class="process-pill process-pill--ink p8 ttu fw440">{{ look.mood }}</span>
              <p class="p4 process-wardrobe__line">{{ look.line }}</p>
              <p class="p7 ttu fw440">The pieces</p>
              <ul class="process-list">
                <li v-for="p in look.pieces" :key="p" class="p6">{{ p }}</li>
              </ul>
            </div>
          </Transition>
        </div>
        <div class="process-wardrobe__stage" role="tabpanel">
          <img
            v-for="(l, i) in process.wardrobe.looks"
            :key="l.n"
            :src="l.src"
            :alt="`Look ${l.n}, ${l.name}: front, back and portrait`"
            class="process-wardrobe__img"
            :class="{ 'is-active': i === activeLook }"
            loading="lazy"
            decoding="async"
          >
          <span class="process-wardrobe__count p7 fw440">{{ pad(activeLook + 1) }}/{{ pad(process.wardrobe.looks.length) }}</span>
        </div>
      </div>
    </section>

    <!-- 05 Locations -->
    <section id="process-locations" class="process-chapter gutters">
      <header class="process-chapter__head">
        <span class="p7 fw440">[ {{ chapterNo('locations') }} ]</span>
        <span class="p7 ttu fw440">Locations</span>
        <span class="p7 ttu fw440 process-chapter__meta">6 sets / 2 states each</span>
      </header>
      <h3 class="h2 h2--s process-chapter__title" data-reveal>{{ process.locations.line }}</h3>
      <p class="p5 process-copy process-lede" data-reveal>{{ process.locations.note }}</p>

      <div class="process-palette" data-reveal>
        <div class="process-palette__master" :style="{ backgroundColor: process.locations.master.hex }">
          <span class="h4">{{ process.locations.master.hex }}</span>
          <span class="p7 ttu fw440">{{ process.locations.master.label }}</span>
        </div>
        <ul class="process-palette__list">
          <li v-for="sw in process.locations.swatches" :key="sw.label">
            <span class="process-palette__chip" :style="{ backgroundColor: sw.hex }" />
            <span class="p8 ttu fw440">{{ sw.label }}</span>
            <span class="p7 fw440">{{ sw.hex }}</span>
          </li>
        </ul>
      </div>

      <article
        v-for="(loc, i) in process.locations.items"
        :key="loc.n"
        class="process-loc"
        :class="{ 'process-loc--flip': i % 2 === 1 }"
      >
        <div class="process-loc__plate" data-reveal>
          <ProcessCompare :mono="loc.mono" :bloom="loc.bloom" :alt="loc.name" />
        </div>
        <div class="process-loc__meta" data-reveal>
          <p class="p7 ttu fw440">LOC {{ loc.n }} / {{ loc.type }}</p>
          <h4 class="h4">{{ loc.name }}</h4>
          <p class="process-loc__tags p7 ttu fw440">
            <span>{{ loc.scenes }}</span>
            <span class="process-loc__hex"><span class="process-palette__chip process-palette__chip--s" :style="{ backgroundColor: loc.hex }" />{{ loc.hex }}</span>
          </p>
          <p class="p6">{{ loc.about }}</p>
          <p class="p7 ttu fw440 process-loc__sub">How the colour arrives</p>
          <ol class="process-list process-list--num">
            <li v-for="a in loc.arrival" :key="a" class="p6">{{ a }}</li>
          </ol>
          <p class="p6 process-loc__direction"><span class="process-dot" aria-hidden="true" />{{ loc.direction }}</p>
        </div>
      </article>
    </section>

    <!-- 06 Props -->
    <section id="process-props" class="process-chapter gutters">
      <header class="process-chapter__head">
        <span class="p7 fw440">[ {{ chapterNo('props') }} ]</span>
        <span class="p7 ttu fw440">Hero props</span>
        <span class="p7 ttu fw440 process-chapter__meta">Turnarounds</span>
      </header>
      <h3 class="h2 h2--s process-chapter__title" data-reveal>Consistent from every angle.</h3>

      <div class="process-props">
        <article v-for="p in process.props" :key="p.n" class="process-prop" data-reveal>
          <ProcessCompare
            v-if="p.compare"
            :mono="p.compare.mono"
            :bloom="p.compare.bloom"
            :alt="p.name"
            mono-label="White"
            bloom-label="Blush pink"
          />
          <div v-else-if="p.src" class="process-prop__img">
            <img :src="p.src" :alt="`${p.name} turnaround`" loading="lazy" decoding="async">
          </div>
          <p class="p7 ttu fw440 process-prop__n">Prop {{ p.n }} / {{ p.where }}</p>
          <h4 class="h4">{{ p.name }}</h4>
          <p class="p6 process-prop__text">{{ p.text }}</p>
        </article>
      </div>
    </section>

    <!-- 07 Vertical concept -->
    <section id="process-vertical" class="process-chapter process-chapter--last">
      <div class="gutters">
        <header class="process-chapter__head">
          <span class="p7 fw440">[ {{ chapterNo('vertical') }} ]</span>
          <span class="p7 ttu fw440">Vertical Concept</span>
          <span class="p7 ttu fw440 process-chapter__meta">{{ process.vertical.tag }}</span>
        </header>
        <h3 class="h2 h2--s process-chapter__title" data-reveal>{{ process.vertical.title }}</h3>
        <p class="p5 process-copy process-lede" data-reveal>{{ process.vertical.note }}</p>
        <div class="process-strip__bar p7 ttu fw440">
          <span>/ Seven looks, one lead</span>
          <span>Drag &rarr;</span>
        </div>
      </div>

      <div
        ref="stripRef"
        class="process-strip"
        :class="{ 'is-dragging': stripDragging }"
        @pointerdown="onStripDown"
        @pointermove="onStripMove"
        @pointerup="onStripUp"
        @pointercancel="onStripUp"
      >
        <ul ref="stripInnerRef" class="process-strip__inner gutters" :style="{ transform: `translate3d(${stripX}px,0,0)` }">
          <li
            v-for="l in process.vertical.looks"
            :key="l.n"
            class="process-strip__item"
            :class="{ 'is-selected': l.n === process.vertical.recommended }"
          >
            <div class="process-strip__img">
              <img :src="l.src" :alt="`Vertical concept look ${l.n}: ${l.name}`" loading="lazy" decoding="async" draggable="false">
              <span v-if="l.n === process.vertical.recommended" class="process-pill p8 ttu fw440">Recommended</span>
            </div>
            <p class="p7 fw440">Look {{ l.n }}</p>
            <p class="p6">{{ l.name }}</p>
          </li>
        </ul>
      </div>

      <div class="gutters">
        <div class="process-split process-split--tight">
          <p class="p7 ttu fw440 process-split__label">Look {{ process.vertical.recommended }} / Recommended</p>
          <p class="p2 process-split__body" data-reveal>{{ process.vertical.recommendedNote }}</p>
        </div>
        <figure v-for="sh in process.vertical.sheets" :key="sh.src" class="process-sheet" data-reveal>
          <img :src="sh.src" :alt="sh.caption" loading="lazy" decoding="async">
          <figcaption class="process-sheet__cap p7 ttu fw440">
            <span>{{ sh.caption }}</span><span>{{ fileName(sh.caption) }}.JPG</span>
          </figcaption>
        </figure>
      </div>
    </section>
  </div>
</template>

<style scoped>
.process {
  background-color: var(--c-paper);
  color: var(--c-ink);
}

.section-title {
  display: flex;
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .section-title {
    padding-bottom: 0.92593vw;
  }
}

/* ---------- Opener ---------- */
.process-head {
  border-top: 0.1rem solid var(--c-ink);
  padding-bottom: 12rem;
  padding-top: 1.2rem;
}

@media (min-width: 1024px) {
  .process-head {
    padding-bottom: 12.26852vw;
    padding-top: 0.69444vw;
  }
}

.process-head__title {
  padding-bottom: 6rem;
}

@media (min-width: 1024px) {
  .process-head__title {
    padding-bottom: 6.94444vw;
  }
}

.process-head__grid {
  display: grid;
  gap: 4.8rem;
}

@media (min-width: 1024px) {
  .process-head__grid {
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, 1fr);
  }

  .process-head__intro {
    grid-column: 1 / span 4;
  }

  .process-index {
    grid-column: 5 / -1;
  }
}

.process-index__link {
  align-items: baseline;
  border-top: 0.1rem solid currentColor;
  column-gap: 1.2rem;
  display: grid;
  grid-template-columns: 4.4rem 1fr;
  padding: 1rem 0;
}

.process-index li:last-child .process-index__link {
  border-bottom: 0.1rem solid currentColor;
}

.process-index__file {
  display: none;
}

@media (min-width: 1024px) {
  .process-index__link {
    column-gap: 0.92593vw;
    grid-template-columns: 4.5vw 1fr auto;
    padding: 0.69444vw 0.46296vw;
  }

  .process-index__file {
    display: block;
    opacity: 0.45;
  }
}

@media (hover: hover) {
  .process-index__link:hover {
    background-color: var(--c-signal);
    color: var(--c-paper);
  }

  .process-index__link:hover .process-index__file {
    opacity: 1;
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .process-index__link {
    transition: background-color 0.3s var(--ease-expo-out), color 0.3s var(--ease-expo-out);
  }
}

/* ---------- Chapter shell ---------- */
.process-chapter {
  padding-bottom: 14rem;
  scroll-margin-top: 4rem;
}

@media (min-width: 1024px) {
  .process-chapter {
    padding-bottom: 14.81481vw;
  }
}

.process-chapter--last {
  padding-bottom: 16rem;
}

@media (min-width: 1024px) {
  .process-chapter--last {
    padding-bottom: 18.51852vw;
  }
}

.process-chapter__head {
  border-top: 0.1rem solid currentColor;
  column-gap: 1.2rem;
  display: grid;
  grid-template-columns: 4.4rem 1fr auto;
  padding-top: 0.8rem;
}

@media (min-width: 1024px) {
  .process-chapter__head {
    column-gap: 0.92593vw;
    grid-template-columns: 4.5vw 1fr auto;
    padding-top: 0.46296vw;
  }
}

.process-chapter__meta {
  opacity: 0.45;
}

.process-chapter__title,
.process-concept__line {
  max-width: 100%;
  padding-bottom: 4rem;
  padding-top: 6rem;
}

@media (min-width: 1024px) {
  .process-chapter__title,
  .process-concept__line {
    max-width: 78%;
    padding-bottom: 3.7037vw;
    padding-top: 7.40741vw;
  }
}

.process-kicker {
  padding-top: 6rem;
}

@media (min-width: 1024px) {
  .process-kicker {
    padding-top: 7.40741vw;
  }
}

.process-kicker + .process-concept__line {
  padding-top: 1.2rem;
}

@media (min-width: 1024px) {
  .process-kicker + .process-concept__line {
    padding-top: 0.92593vw;
  }
}

.process-copy {
  max-width: 60rem;
}

.process-lede {
  padding-bottom: 6rem;
}

@media (min-width: 1024px) {
  .process-copy {
    max-width: 40vw;
  }

  .process-lede {
    margin-left: calc((100% + var(--gutter-desktop)) / 9 * 4);
    padding-bottom: 6.94444vw;
  }
}

/* Label column + body column rows (reference .case-intro rhythm) */
.process-split {
  display: grid;
  gap: 1.6rem;
  padding-top: 6rem;
}

.process-split--tight {
  padding-bottom: 6rem;
}

@media (min-width: 1024px) {
  .process-split {
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, 1fr);
    padding-top: 6.94444vw;
  }

  .process-split--tight {
    padding-bottom: 6.94444vw;
  }

  .process-split__label {
    grid-column: 1 / span 3;
  }

  .process-split__body {
    grid-column: 4 / -1;
  }
}

.process-split__body > * + * {
  margin-top: 2rem;
}

@media (min-width: 1024px) {
  .process-split__body > * + * {
    margin-top: 1.38889vw;
  }
}

.process-rules__row,
.process-script__row {
  border-top: 0.1rem solid currentColor;
  column-gap: 1.2rem;
  display: grid;
  grid-template-columns: 3rem 1fr;
  padding: 1.2rem 0;
  row-gap: 0.4rem;
}

.process-rules__row > :last-child,
.process-script__row > :last-child {
  grid-column: 2;
}

.process-split__body > .process-rules__row + .process-rules__row,
.process-split__body > .process-script__row + .process-script__row {
  margin-top: 0;
}

.process-rules__row:last-child,
.process-script__row:last-child {
  border-bottom: 0.1rem solid currentColor;
}

.process-script__row {
  grid-template-columns: 10rem 1fr;
}

.process-script__colour {
  opacity: 0.6;
}

@media (min-width: 1024px) {
  .process-rules__row {
    column-gap: 0.92593vw;
    grid-template-columns: 3vw 11vw 1fr;
    padding: 0.92593vw 0;
  }

  .process-rules__row > :last-child {
    grid-column: auto;
  }

  .process-script__row {
    column-gap: 0.92593vw;
    grid-template-columns: 9vw 17vw 1fr;
    padding: 0.92593vw 0;
  }

  .process-script__row > :last-child {
    grid-column: auto;
  }
}

.process-dot {
  background-color: var(--c-signal);
  border-radius: 50%;
  display: inline-block;
  height: 0.7rem;
  margin-right: 0.8rem;
  transform: translateY(-0.1rem);
  width: 0.7rem;
}

@media (min-width: 1024px) {
  .process-dot {
    height: 0.46296vw;
    margin-right: 0.46296vw;
    width: 0.46296vw;
  }
}

.process-pill {
  background-color: var(--c-signal);
  border-radius: 2rem;
  color: var(--c-paper);
  left: 0.8rem;
  padding: 0.2rem 0.7rem;
  position: absolute;
  top: 0.8rem;
}

.process-pill--ink {
  background-color: var(--c-ink);
  display: inline-block;
  position: static;
}

@media (min-width: 1024px) {
  .process-pill {
    left: 0.46296vw;
    top: 0.46296vw;
  }
}

.process-list li {
  padding-left: 1.4rem;
  position: relative;
}

.process-list li::before {
  content: '–';
  left: 0;
  position: absolute;
}

.process-list--num {
  counter-reset: arrive;
}

.process-list--num li {
  counter-increment: arrive;
  padding-left: 2.4rem;
}

.process-list--num li::before {
  content: counter(arrive, decimal-leading-zero);
  font-size: 0.75em;
  top: 0.25em;
}

@media (min-width: 1024px) {
  .process-list li {
    padding-left: 1.15741vw;
  }

  .process-list--num li {
    padding-left: 1.85185vw;
  }
}

/* ---------- Storyboard ---------- */
.process-scene {
  border-top: 0.1rem solid var(--c-dim);
  display: grid;
  gap: 2.4rem;
  padding: 2.4rem 0 6rem;
}

@media (min-width: 1024px) {
  .process-scene {
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, 1fr);
    padding: 0.92593vw 0 5.55556vw;
  }

  .process-scene__meta {
    align-self: start;
    grid-column: 1 / span 3;
    padding-right: 2vw;
    position: sticky;
    top: 5vw;
  }

  .process-scene__frames {
    grid-column: 4 / -1;
  }
}

.process-scene__tc {
  opacity: 0.45;
}

.process-scene__title {
  padding: 0.8rem 0 1.6rem;
}

@media (min-width: 1024px) {
  .process-scene__title {
    padding: 0.46296vw 0 1.15741vw;
  }
}

.process-scene__frames {
  display: grid;
  gap: 2.4rem 0.8rem;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .process-scene__frames {
    grid-template-columns: repeat(2, 1fr);
  }

  .process-scene__frames--single {
    grid-template-columns: 1fr;
  }
}

@media (min-width: 1024px) {
  .process-scene__frames {
    gap: 1.85185vw var(--gutter-desktop);
  }
}

.process-frame__img {
  aspect-ratio: 16 / 9;
  background-color: var(--c-mist);
  overflow: hidden;
  position: relative;
}

.process-frame__img img,
.process-cast__img img,
.process-strip__img img,
.process-prop__img img {
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.process-frame__id {
  background-color: var(--c-ink);
  border-radius: 2rem;
  color: var(--c-paper);
  left: 0.8rem;
  padding: 0.2rem 0.7rem;
  position: absolute;
  top: 0.8rem;
}

@media (min-width: 1024px) {
  .process-frame__id {
    left: 0.46296vw;
    top: 0.46296vw;
  }
}

.process-frame figcaption {
  max-width: 44rem;
  padding-top: 0.8rem;
}

@media (min-width: 1024px) {
  .process-frame figcaption {
    max-width: 90%;
    padding-top: 0.46296vw;
  }
}

/* ---------- Casting ---------- */
.process-cast {
  display: grid;
  gap: 3.2rem 0.8rem;
  grid-template-columns: repeat(2, 1fr);
  padding-bottom: 8rem;
}

@media (min-width: 768px) {
  .process-cast {
    grid-template-columns: repeat(5, 1fr);
  }
}

@media (min-width: 1024px) {
  .process-cast {
    gap: var(--gutter-desktop);
    padding-bottom: 9.25926vw;
  }
}

.process-cast__img {
  aspect-ratio: 3 / 4;
  background-color: var(--c-mist);
  overflow: hidden;
  position: relative;
}

.process-cast__img img {
  object-position: 50% 0;
}

.process-cast__item:not(.is-selected) .process-cast__img img {
  filter: grayscale(1);
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .process-cast__img img {
    transition: filter 0.6s var(--ease-expo-out), transform 1.2s var(--ease-expo-out);
  }

  .process-cast__item:hover .process-cast__img img {
    filter: none;
    transform: scale(1.03);
  }
}

.process-cast__n {
  padding-top: 0.8rem;
}

.process-cast__item.is-selected .process-cast__n {
  color: var(--c-signal);
}

.process-cast__traits {
  opacity: 0.55;
  padding-top: 0.4rem;
}

@media (min-width: 1024px) {
  .process-cast__n {
    padding-top: 0.46296vw;
  }
}

/* Full-width sheets with filename caption bar */
.process-sheet + .process-sheet {
  margin-top: 0.8rem;
}

@media (min-width: 1024px) {
  .process-sheet + .process-sheet {
    margin-top: var(--gutter-desktop);
  }
}

.process-sheet img {
  display: block;
  height: auto;
  width: 100%;
}

.process-sheet__cap {
  display: flex;
  gap: 1.6rem;
  justify-content: space-between;
  padding-top: 0.6rem;
}

.process-sheet__cap span:last-child {
  opacity: 0.45;
}

@media (min-width: 1024px) {
  .process-sheet__cap {
    padding-top: 0.34722vw;
  }
}

/* ---------- Wardrobe ---------- */
.process-wardrobe {
  display: grid;
  gap: 2.4rem;
}

@media (min-width: 1024px) {
  .process-wardrobe {
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, 1fr);
  }

  .process-wardrobe__side {
    display: flex;
    flex-direction: column;
    grid-column: 1 / span 3;
    justify-content: space-between;
    padding-right: 1vw;
  }

  .process-wardrobe__stage {
    grid-column: 4 / -1;
  }
}

.process-wardrobe__tab {
  align-items: baseline;
  border-top: 0.1rem solid currentColor;
  color: inherit;
  column-gap: 1.2rem;
  display: grid;
  grid-template-columns: 6rem 1fr;
  padding: 1rem 0;
  text-align: left;
  width: 100%;
}

.process-wardrobe__tabs li:last-child .process-wardrobe__tab {
  border-bottom: 0.1rem solid currentColor;
}

.process-wardrobe__tab:not(.is-active) {
  opacity: 0.35;
}

.process-wardrobe__tab.is-active {
  color: var(--c-signal);
}

@media (min-width: 1024px) {
  .process-wardrobe__tab {
    column-gap: 0.92593vw;
    grid-template-columns: 5vw 1fr;
    padding: 0.69444vw 0;
  }
}

@media (hover: hover) {
  .process-wardrobe__tab:hover {
    opacity: 1;
  }
}

.process-wardrobe__detail {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding-top: 2.4rem;
}

@media (min-width: 1024px) {
  .process-wardrobe__detail {
    gap: 0.92593vw;
    padding-top: 2.31481vw;
  }
}

.process-wardrobe__detail .process-pill--ink {
  align-self: flex-start;
}

.process-wardrobe__stage {
  aspect-ratio: 1672 / 941;
  background-color: var(--c-mist);
  overflow: hidden;
  position: relative;
}

.process-wardrobe__img {
  height: 100%;
  inset: 0;
  object-fit: cover;
  opacity: 0;
  position: absolute;
  width: 100%;
}

.process-wardrobe__img.is-active {
  opacity: 1;
}

@media (prefers-reduced-motion: no-preference) {
  .process-wardrobe__img {
    transform: scale(1.02);
    transition: opacity 0.7s var(--ease-expo-out), transform 1.4s var(--ease-expo-out);
  }

  .process-wardrobe__img.is-active {
    transform: scale(1);
  }
}

.process-wardrobe__count {
  background-color: var(--c-paper);
  border-radius: 2rem;
  padding: 0.2rem 0.7rem;
  position: absolute;
  right: 0.8rem;
  top: 0.8rem;
}

@media (min-width: 1024px) {
  .process-wardrobe__count {
    right: 0.46296vw;
    top: 0.46296vw;
  }
}

.process-fade-enter-active,
.process-fade-leave-active {
  transition: opacity 0.3s var(--ease-expo-out), transform 0.5s var(--ease-expo-out);
}

.process-fade-enter-from {
  opacity: 0;
  transform: translateY(1rem);
}

.process-fade-leave-to {
  opacity: 0;
}

/* ---------- Locations ---------- */
.process-palette {
  display: grid;
  gap: 1.6rem;
  padding-bottom: 10rem;
}

@media (min-width: 1024px) {
  .process-palette {
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, 1fr);
    padding-bottom: 9.25926vw;
  }
}

.process-palette__master {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 16rem;
  padding: 1.2rem;
}

@media (min-width: 1024px) {
  .process-palette__master {
    grid-column: 1 / span 3;
    min-height: 14vw;
    padding: 0.92593vw;
  }
}

.process-palette__list {
  display: grid;
  gap: 1.6rem 0.8rem;
  grid-template-columns: repeat(4, 1fr);
}

@media (min-width: 1024px) {
  .process-palette__list {
    align-content: end;
    gap: var(--gutter-desktop);
    grid-column: 4 / -1;
    grid-template-columns: repeat(8, 1fr);
  }
}

.process-palette__list li {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.process-palette__chip {
  aspect-ratio: 1 / 1;
  display: block;
  width: 100%;
}

.process-palette__chip--s {
  aspect-ratio: auto;
  border-radius: 50%;
  display: inline-block;
  height: 1rem;
  margin-right: 0.5rem;
  transform: translateY(0.1rem);
  width: 1rem;
}

@media (min-width: 1024px) {
  .process-palette__chip--s {
    height: 0.69444vw;
    margin-right: 0.34722vw;
    width: 0.69444vw;
  }
}

.process-loc {
  display: grid;
  gap: 2.4rem;
  padding-bottom: 8rem;
}

@media (min-width: 1024px) {
  .process-loc {
    align-items: start;
    column-gap: var(--gutter-desktop);
    grid-template-columns: repeat(9, 1fr);
    padding-bottom: 9.25926vw;
  }

  .process-loc__plate {
    grid-column: 1 / span 6;
  }

  .process-loc__meta {
    grid-column: 7 / -1;
    padding-left: 1vw;
  }

  .process-loc--flip .process-loc__plate {
    grid-column: 4 / -1;
    grid-row: 1;
  }

  .process-loc--flip .process-loc__meta {
    grid-column: 1 / span 3;
    grid-row: 1;
    padding-left: 0;
    padding-right: 1vw;
  }
}

.process-loc__meta {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

@media (min-width: 1024px) {
  .process-loc__meta {
    gap: 0.92593vw;
  }
}

.process-loc__tags {
  display: flex;
  gap: 1.6rem;
  opacity: 0.7;
}

.process-loc__hex {
  align-items: center;
  display: inline-flex;
}

.process-loc__sub {
  padding-top: 0.8rem;
}

.process-loc__direction {
  border-top: 0.1rem solid var(--c-dim);
  padding-top: 1.2rem;
}

@media (min-width: 1024px) {
  .process-loc__direction {
    padding-top: 0.92593vw;
  }
}

/* ---------- Props ---------- */
.process-props {
  display: grid;
  gap: 6rem 0.8rem;
}

@media (min-width: 768px) {
  .process-props {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .process-props {
    gap: var(--gutter-desktop);
  }
}

.process-prop__img {
  aspect-ratio: 1360 / 768;
  background-color: var(--c-mist);
  overflow: hidden;
}

.process-prop__n {
  padding: 1.2rem 0 0.4rem;
}

.process-prop__text {
  max-width: 52rem;
  padding-top: 1.2rem;
}

@media (min-width: 1024px) {
  .process-prop__n {
    padding: 0.92593vw 0 0.23148vw;
  }

  .process-prop__text {
    max-width: 85%;
    padding-top: 0.92593vw;
  }
}

/* ---------- Vertical strip ---------- */
.process-strip__bar {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .process-strip__bar {
    padding-bottom: 0.92593vw;
  }
}

.process-strip {
  cursor: grab;
  overflow-x: auto;
  scrollbar-width: none;
  touch-action: pan-x pan-y;
  user-select: none;
}

.process-strip::-webkit-scrollbar {
  display: none;
}

@media (hover: hover) and (pointer: fine) {
  .process-strip {
    overflow-x: hidden;
  }
}

.process-strip.is-dragging {
  cursor: grabbing;
}

.process-strip__inner {
  display: flex;
  gap: 0.8rem;
  width: max-content;
}

@media (prefers-reduced-motion: no-preference) {
  .process-strip__inner {
    transition: transform 0.08s linear;
  }
}

@media (min-width: 1024px) {
  .process-strip__inner {
    gap: var(--gutter-desktop);
  }
}

.process-strip__item {
  flex: 0 0 auto;
  width: 22rem;
}

@media (min-width: 1024px) {
  .process-strip__item {
    width: 17.5vw;
  }
}

.process-strip__img {
  aspect-ratio: 760 / 1661;
  background-color: var(--c-mist);
  margin-bottom: 0.8rem;
  overflow: hidden;
  position: relative;
}

.process-strip__item:not(.is-selected) .process-strip__img img {
  filter: grayscale(1);
}

.process-strip__item.is-selected .p7 {
  color: var(--c-signal);
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .process-strip__img img {
    transition: filter 0.6s var(--ease-expo-out);
  }

  .process-strip__item:hover .process-strip__img img {
    filter: none;
  }
}

@media (min-width: 1024px) {
  .process-strip__img {
    margin-bottom: 0.46296vw;
  }
}
</style>
