<script setup lang="ts">
import type { ProjectCaseStudy } from '~/data/projects'
import { getMediaSlot } from '~/data/media-manifest'
import { filmSlotId, findFilm, type WorkFilm } from '~/data/work-films'
import type { CaseContent } from '~/data/process/case-study'

const props = defineProps<{
  project: ProjectCaseStudy
  content: CaseContent
}>()

const nuxtApp = useNuxtApp()
const pad = (n: number) => String(n).padStart(2, '0')

// Named shapes; anything else (The Funeral is a hair off) reads as 16:9.
const shapeOf = (f: WorkFilm) => {
  const r = f.width / f.height
  return r < 0.6 ? '9:16' : r < 0.9 ? '3:4' : '16:9'
}

const films = computed(() =>
  props.project.films
    .map((file) => findFilm(file))
    .filter((f): f is WorkFilm => !!f)
    .map((film, idx) => ({
      n: pad(idx + 1),
      slotId: filmSlotId(film.file),
      poster: (idx === 0 && props.content.cover) || getMediaSlot(filmSlotId(film.file)).poster || undefined,
      title: film.title,
      line: props.content.filmLines[idx] ?? '',
      meta: `${shapeOf(film)} · ${film.duration}`,
      ratio: `${film.width} / ${film.height}`,
      tall: film.height > film.width,
    })),
)

const tall = computed(() => !!films.value[0]?.tall)
const shape = computed(() => ({
  '--film-ratio': tall.value ? films.value[0]!.ratio : '16 / 9',
  '--frame-ratio': props.content.frameRatio ?? (tall.value ? films.value[0]!.ratio : '16 / 9'),
  '--film-count': films.value.length,
}))

const playing = ref<number | null>(null)

/** Stages stay open until their own row is clicked again. */
const openIds = ref<string[]>([])
// Panels mount on first open and then stay, so the close animation has content.
const mounted = reactive(new Set<string>())
const { holdRow } = useAccordionAnchor()
const toggle = async (id: string, event: MouseEvent) => {
  const opening = !openIds.value.includes(id)
  holdRow(event.currentTarget as HTMLElement, opening)
  if (!opening) {
    openIds.value = openIds.value.filter((open) => open !== id)
    return
  }
  mounted.add(id)
  await nextTick()
  if (!openIds.value.includes(id)) openIds.value = [...openIds.value, id]
}

// Page height changed: keep the next-project card's scroll positions right.
const onPanelSettled = (event: TransitionEvent) => {
  if (event.target === event.currentTarget && event.propertyName === 'grid-template-rows') {
    nuxtApp.$ScrollTrigger?.refresh()
  }
}
</script>

<template>
  <div class="fc" :class="{ 'fc--tall': tall }" :style="shape">
    <section id="case-intro" class="fc-wrap fc-intro">
      <h2 class="fc-lead">{{ project.intro }}</h2>
      <p class="fc-label fc-intro__label">/ Behind the lab</p>
      <dl class="fc-meta">
        <div>
          <dt class="fc-head">Assignment</dt>
          <dd>{{ project.assignment }}</dd>
        </div>
        <div>
          <dt class="fc-head">What we created</dt>
          <dd>{{ project.created }}</dd>
        </div>
        <div>
          <dt class="fc-head">Our approach</dt>
          <dd>{{ project.approach }}</dd>
        </div>
        <div>
          <dt class="fc-head">Client</dt>
          <dd>{{ project.client }}<br><span class="fc-muted">{{ content.clientNote }}</span></dd>
        </div>
      </dl>
    </section>

    <section class="fc-wrap fc-section">
      <p class="fc-label">/ At a glance</p>
      <h2 class="fc-display">The Output</h2>
      <ul class="fc-stats">
        <li v-for="s in content.stats" :key="s.label" class="fc-stat">
          <span class="fc-stat__value">{{ s.value }}</span>
          <span class="fc-stat__label">{{ s.label }}</span>
          <span class="fc-stat__note">{{ s.note }}</span>
        </li>
      </ul>

      <div class="fc-tables">
        <div>
          <p class="fc-table-head fc-label">
            <span class="fc-head">{{ films.length > 1 ? 'The films' : 'The film' }}</span><span>{{ content.runtime }} total</span>
          </p>
          <div v-for="f in films" :key="f.n" class="fc-row">
            <span class="fc-row__n">{{ f.n }}</span>
            <span class="fc-row__title">{{ f.title }}<span class="fc-row__sub">{{ f.line }}</span></span>
            <span class="fc-label">{{ f.meta }}</span>
          </div>
        </div>
        <div>
          <p class="fc-table-head fc-label"><span class="fc-head">{{ content.table.label }}</span><span>{{ content.table.count }}</span></p>
          <div v-for="(s, idx) in content.table.rows" :key="s.title" class="fc-row">
            <span class="fc-row__n">{{ pad(idx + 1) }}</span>
            <span class="fc-row__title">{{ s.title }}<span class="fc-row__sub">{{ s.sub }}</span></span>
            <span class="fc-label">{{ s.kind }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="fc-wrap fc-section">
      <p class="fc-label">/ The campaign</p>
      <h2 class="fc-display">{{ films.length > 1 ? 'The Films' : 'The Film' }}</h2>
      <div class="fc-films" :class="{ 'fc-films--solo': films.length === 1 }">
        <figure v-for="(f, idx) in films" :key="f.slotId" class="fc-film" :class="{ 'fc-film--main': idx === 0 }">
          <div class="fc-film__frame">
            <MediaSlot
              :slot-id="f.slotId"
              :autoplay="playing === idx"
              :autoplay-in-view="false"
              :controls="playing === idx"
              :muted="playing !== idx"
            />
            <button
              v-if="playing !== idx"
              type="button"
              class="fc-play"
              :aria-label="`Play ${f.title}`"
              @click="playing = idx"
            >
              <!-- Films fade up from black, so hold the still until Play. -->
              <img :src="f.poster" alt="" class="fc-play__still" width="1280" height="720" loading="lazy">
              <span class="fc-play__chip">▶ Play</span>
            </button>
          </div>
          <figcaption>
            <span class="fc-film__meta fc-label">
              <span>{{ films.length > 1 ? `${f.n} / ${pad(films.length)}` : 'Main film' }}</span><span>{{ f.meta }}</span>
            </span>
            <span class="fc-film__title">{{ f.title }}</span>
          </figcaption>
        </figure>

        <div class="fc-overview">
          <h3 class="fc-head">Overview</h3>
          <p class="fc-overview__copy">{{ project.overview }}</p>
        </div>
      </div>
    </section>

    <section class="fc-wrap fc-section">
      <p class="fc-label">/ How it was made</p>
      <div class="fc-split">
        <h2 class="fc-display">The Process</h2>
        <p class="fc-copy">
          {{ content.processIntro }}
          <span class="fc-hint">Tap any stage to see inside.</span>
        </p>
      </div>

      <div class="fc-process">
        <div v-for="c in content.chapters" :key="c.id" class="fc-step" :class="{ 'is-open': openIds.includes(c.id) }">
          <h3 class="fc-step__heading">
            <button
              type="button"
              class="fc-step__row"
              :aria-expanded="openIds.includes(c.id)"
              :aria-controls="`fc-${c.id}`"
              @click="toggle(c.id, $event)"
            >
              <span class="fc-step__n">{{ c.n }}</span>
              <span class="fc-step__title">{{ c.title }}</span>
              <span class="fc-step__note">{{ c.note }}</span>
              <span class="fc-step__arrow" aria-hidden="true">→</span>
            </button>
          </h3>

          <div :id="`fc-${c.id}`" class="fc-panel" :inert="!openIds.includes(c.id)" @transitionend="onPanelSettled">
            <div class="fc-panel__clip">
              <div v-if="mounted.has(c.id)" class="fc-panel__body">
                <p v-if="c.text" class="fc-panel__text">{{ c.text }}</p>

                <dl v-if="c.facts" class="fc-facts">
                  <div v-for="fact in c.facts" :key="fact.label">
                    <dt class="fc-head">{{ fact.label }}</dt>
                    <dd>{{ fact.text }}</dd>
                  </div>
                </dl>

                <div v-if="c.beats">
                  <p class="fc-table-head fc-label"><span class="fc-head">{{ c.beats.label }}</span><span>{{ c.beats.rows.length }}</span></p>
                  <div v-for="(b, bi) in c.beats.rows" :key="b.time" class="fc-beat">
                    <span class="fc-beat__time">{{ b.time }}</span>
                    <span class="fc-beat__title">{{ pad(bi + 1) }} · {{ b.title }}</span>
                    <span>{{ b.text }}</span>
                    <span class="fc-muted">{{ b.tag }}</span>
                  </div>
                </div>

                <div v-if="c.notes">
                  <p class="fc-table-head fc-label"><span class="fc-head">{{ c.notes.label }}</span><span>{{ c.notes.rows.length }}</span></p>
                  <div v-for="(q, qi) in c.notes.rows" :key="q.quote" class="fc-note">
                    <span class="fc-row__n">{{ pad(qi + 1) }}</span>
                    <span class="fc-note__quote">“{{ q.quote }}”</span>
                    <span class="fc-muted">{{ q.where }}</span>
                  </div>
                </div>

                <div v-for="(g, gi) in c.groups" :key="gi" class="fc-group">
                  <p v-if="g.label" class="fc-table-head fc-label">
                    <span class="fc-head">{{ g.label }}</span><span>{{ g.count }}</span>
                  </p>
                  <div class="fc-frames" :class="{ 'fc-frames--three': g.frames.length % 3 === 0 && g.frames.length < 12 }">
                    <figure v-for="fr in g.frames" :key="fr.src">
                      <img :src="fr.src" :alt="`${g.label ? `${g.label}: ` : ''}${fr.label}`" width="960" height="540" loading="lazy">
                      <figcaption>
                        {{ fr.label }}<span v-if="fr.note" class="fc-muted">{{ fr.note }}</span>
                        <ul v-if="fr.details" class="fc-details">
                          <li v-for="d in fr.details" :key="d">{{ d }}</li>
                        </ul>
                      </figcaption>
                    </figure>
                  </div>
                </div>

                <div v-if="c.palettes" class="fc-palettes" :class="{ 'fc-palettes--solo': c.palettes.length === 1 }">
                  <figure v-for="pal in c.palettes" :key="pal.film">
                    <img :src="pal.src" :alt="`Frame from ${pal.film}`" width="960" height="540" loading="lazy">
                    <div class="fc-swatches" aria-hidden="true">
                      <span v-for="hex in pal.colours" :key="hex" :style="{ background: hex }" />
                    </div>
                    <figcaption>{{ pal.film }}<span class="fc-muted">{{ pal.light }}</span></figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.fc {
  background: var(--c-paper);
  color: var(--c-ink);
  letter-spacing: -0.01em;
  position: relative;
  z-index: 3;
}

.fc-wrap {
  box-sizing: border-box;
  margin: 0 auto;
  max-width: 144rem;
  padding: 0 2.4rem;
}

.fc-intro {
  padding-bottom: 12rem;
  padding-top: 6.4rem;
}

.fc-section {
  padding-bottom: 14rem;
}

.fc-label {
  font-size: 1.2rem;
  font-weight: 440;
  letter-spacing: 0.01em;
  line-height: 1.3;
  text-transform: uppercase;
}

.fc-muted {
  color: rgba(11, 11, 11, 0.6);
}

.fc-lead {
  font-size: clamp(3.2rem, 3.8vw, 5.6rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.04;
  max-width: 24ch;
}

.fc-intro__label {
  margin-bottom: 1.6rem;
  margin-top: 8rem;
}

.fc-meta {
  border-top: 1px solid var(--c-ink);
  display: grid;
  gap: 3.2rem 2.4rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr));
  padding-top: 1.6rem;
}

.fc-meta dd,
.fc-facts dd {
  font-size: 2rem;
  line-height: 1.3;
  margin: 0.8rem 0 0;
}

.fc-display {
  font-size: clamp(5.6rem, 9vw, 14rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.88;
  margin: 1.6rem 0 4.8rem;
}

.fc-copy {
  font-size: 1.9rem;
  line-height: 1.4;
  max-width: 46rem;
  }
  
  .fc-split {
  align-items: flex-end;
  display: flex;
  flex-wrap: wrap;
  gap: 2.4rem;
  justify-content: space-between;
  margin-bottom: 4.8rem;
}

/* Output tiles */
.fc-stats {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
}

.fc-stat {
  background: var(--c-canvas);
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-height: 22rem;
  padding: 1.4rem;
}

.fc-stat__value {
  font-size: min(8.8rem, 38cqi); /* keeps 01:05 inside its tile */
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.85;
  margin-bottom: auto;
}

.fc-stat__label {
  font-size: 1.3rem;
  font-weight: 440;
  text-transform: uppercase;
}

.fc-stat__note {
  color: rgba(11, 11, 11, 0.55);
  font-size: 1.2rem;
}

/* Ruled tables */
.fc-tables {
  display: grid;
  gap: 4.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 48rem), 1fr));
  margin-top: 7.2rem;
}

.fc-table-head {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1rem;
}

.fc-row {
  align-items: baseline;
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  display: grid;
  gap: 1.2rem;
  grid-template-columns: 4rem minmax(0, 1fr) auto;
  padding: 1.4rem 0;
}

.fc-row__n {
  color: rgba(11, 11, 11, 0.55);
}

.fc-row__title {
  font-size: 1.8rem;
}

.fc-row__sub {
  color: rgba(11, 11, 11, 0.55);
  display: block;
  font-size: 1.4rem;
  margin-top: 0.4rem;
}

/* Films */
.fc-films {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 32rem), 1fr));
}

.fc-film {
  margin: 0;
  }
  
  .fc-film--main {
  grid-column: 1 / -1;
  margin-bottom: 1.6rem;
  }
  
  .fc-overview {
  padding-top: 2.4rem;
  }
  
  .fc-overview__copy {
  font-size: 2.2rem;
  line-height: 1.35;
  margin-top: 1.2rem;
}

.fc-film__frame {
  aspect-ratio: var(--film-ratio);
  background: var(--c-ink);
  overflow: hidden;
  position: relative;
}

.fc-play {
  align-items: center;
  cursor: pointer;
  display: flex;
  inset: 0;
  justify-content: center;
  position: absolute;
  width: 100%;
  z-index: 4;
}

.fc-play__still {
  height: 100%;
  inset: 0;
  object-fit: cover;
  position: absolute;
  width: 100%;
}

.fc-play__chip {
  color: var(--c-paper);
  font-size: 1.8rem;
  font-weight: 500;
  padding: 1rem 1.8rem;
  position: relative;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.65);
  transition: transform 0.25s ease;
  }
  
  .fc-film--main .fc-play__chip {
  font-size: 2.6rem;
}

.fc-play:hover .fc-play__chip {
  transform: scale(1.05);
}

.fc-play:focus-visible,
.fc-step__row:focus-visible {
  outline: 2px solid var(--c-signal);
  outline-offset: -2px;
}

.fc-step__row:focus-visible {
  outline-color: var(--c-ink);
}

.fc-film__meta {
  display: flex;
  justify-content: space-between;
  padding: 0.8rem 0;
}

.fc-film__title {
  display: block;
  font-size: 2.2rem;
}

/* Process */
.fc-process {
  border-top: 1px solid var(--c-ink);
}

.fc-step {
  border-bottom: 1px solid rgba(11, 11, 11, 0.16);
}

.fc-step__heading {
  font: inherit;
}

.fc-step__row {
  align-items: baseline;
  cursor: pointer;
  display: grid;
  gap: 0.8rem;
  grid-template-columns: 1fr;
  padding: 1.8rem 1.2rem;
  position: relative;
  text-align: left;
  width: 100%;
}

.fc-step__row::before {
  background: var(--c-signal);
  content: '';
  inset: 0;
  position: absolute;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.5s var(--ease-expo-out);
}

.is-open .fc-step__row::before {
  transform: none;
}

.fc-step__row > * {
  position: relative;
  transition: transform 0.5s var(--ease-expo-out);
}

.is-open .fc-step__n {
  transform: translateX(0.4rem);
  }
  
  .is-open .fc-step__title {
  transform: translateX(0.8rem);
}

.fc-step__n {
  font-size: 1.2rem;
  font-weight: 440;
}

.fc-step__title {
  font-size: clamp(2rem, 2.2vw, 3rem);
  font-weight: 500;
  letter-spacing: -0.03em;
}

.fc-step__note {
  color: rgba(11, 11, 11, 0.65);
  font-size: 1.5rem;
}

.fc-step__arrow {
  font-size: 1.4rem;
  text-align: right;
}

.is-open .fc-step__arrow {
  opacity: 0;
}

.fc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.6s var(--ease-expo-out);
}

.is-open .fc-panel {
  grid-template-rows: 1fr;
}

.fc-panel__clip {
  min-height: 0;
  overflow: hidden;
}

.fc-panel__body {
  display: grid;
  gap: 4rem;
  padding: 3.2rem 0 5.6rem;
}

.fc-panel__text {
  font-size: clamp(2.4rem, 2.6vw, 3.8rem);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.1;
  max-width: 26ch;
}

.fc-facts {
  display: grid;
  gap: 2.8rem 2.4rem;
}

.fc-frames,
.fc-palettes {
  display: grid;
  gap: 2rem 0.8rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.fc-frames figure,
.fc-palettes figure {
  margin: 0;
}

.fc-frames img,
.fc-palettes img {
  aspect-ratio: var(--frame-ratio);
  background: var(--c-canvas);
  display: block;
  height: auto;
  object-fit: cover;
  width: 100%;
}

.fc-frames figcaption,
.fc-palettes figcaption {
  font-size: 1.4rem;
  line-height: 1.3;
  padding-top: 0.8rem;
}

.fc-frames figcaption .fc-muted,
.fc-palettes figcaption .fc-muted {
  display: block;
}

.fc-swatches {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  height: 4.8rem;
}

.fc-palettes.fc-palettes--solo {
  grid-template-columns: 1fr;
}

/* Beat script and review notes */
.fc-beat,
.fc-note {
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  display: grid;
  font-size: 1.5rem;
  gap: 0.6rem 1.6rem;
  line-height: 1.35;
  padding: 1.4rem 0;
}

.fc-note {
  grid-template-columns: 3rem minmax(0, 1fr);
}

.fc-note .fc-muted {
  grid-column: 2;
}

.fc-beat__time {
  font-size: 1.3rem;
  font-variant-numeric: tabular-nums;
}

.fc-beat__title,
.fc-note__quote {
  font-size: 1.8rem;
}

.fc-details {
  margin-top: 0.8rem;
}

.fc-details li {
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  padding: 0.6rem 0;
}

@media (hover: hover) {
  .fc-stat {
    transition: background-color 0.3s ease;
  }

  .fc-stat:hover {
    background: var(--c-signal);
  }

  .fc-step__row:hover::before {
    transform: none;
  }

  .fc-step__row:hover .fc-step__n,
  .fc-step__row:hover .fc-step__arrow {
    transform: translateX(0.4rem);
  }

  .fc-step__row:hover .fc-step__title {
    transform: translateX(0.8rem);
  }
}

@media (min-width: 768px) {
  .fc-overview {
    padding: 0 0 0 1.6rem;
  }

  .fc-films--solo .fc-overview {
    grid-column: 1 / -1;
    max-width: 72rem;
    padding: 1.6rem 0 0;
  }

  .fc-beat {
    align-items: baseline;
    grid-template-columns: 11rem minmax(0, 1fr) minmax(0, 1.6fr) minmax(0, 0.8fr);
  }

  .fc-note {
    align-items: baseline;
    grid-template-columns: 4rem minmax(0, 2fr) minmax(0, 1fr);
  }

  .fc-note .fc-muted {
    grid-column: auto;
  }

  .fc-palettes--solo figure {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    grid-template-rows: 1fr auto;
  }

  .fc-palettes--solo img {
    grid-row: 1 / 3;
  }

  .fc-palettes--solo .fc-swatches {
    height: 100%;
  }

  .fc-palettes--solo figcaption {
    padding-left: 1.6rem;
  }

  .fc-facts {
    grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
  }

  .fc-step__row {
    gap: 1.6rem;
    grid-template-columns: 7rem minmax(0, 1fr) minmax(0, 1.2fr) 4rem;
  }

  .fc-frames--three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .fc-frames:not(.fc-frames--three),
  .fc-palettes {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

/* Vertical films: side by side, with the overview beside them. */
.fc--tall .fc-films {
  row-gap: 3.2rem;
}

.fc--tall .fc-film--main {
  grid-column: auto;
  margin-bottom: 0;
}

@media (min-width: 1024px) {
  .fc--tall .fc-films {
    column-gap: 2.4rem;
    grid-template-columns: repeat(var(--film-count), minmax(0, 42rem)) minmax(0, 1fr);
  }

  .fc--tall .fc-overview {
    grid-column: auto;
    max-width: 48rem;
    padding-top: 0;
  }

  .fc--tall .fc-frames,
  .fc--tall .fc-frames--three {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .fc-panel,
  .fc-step__row::before,
  .fc-step__row > *,
  .fc-play__chip {
    transition: none;
  }
}

/* Reading order at a glance: bold headings, smaller and softer text under them. */
.fc-head {
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  text-transform: none;
}

.fc-meta dd,
.fc-facts dd,
.fc-copy,
.fc-overview__copy {
  color: rgba(11, 11, 11, 0.72);
  font-size: 1.7rem;
  line-height: 1.5;
}

.fc-overview__copy {
  max-width: 58ch;
}

.fc-table-head {
  align-items: baseline;
}

.fc-stat__label {
  font-size: 1.6rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.15;
  text-transform: none;
}

.fc-stat__note {
  color: rgba(11, 11, 11, 0.65);
  font-size: 1.4rem;
  line-height: 1.3;
}

.fc-row__title,
.fc-film__title,
.fc-step__title,
.fc-beat__title,
.fc-display {
  font-weight: 600;
}

.fc-row__sub {
  color: rgba(11, 11, 11, 0.65);
  font-weight: 400;
}

@media (max-width: 767px) {
  .fc-intro {
    padding-bottom: 7.2rem;
    padding-top: 4.8rem;
  }

  .fc-section {
    padding-bottom: 8.8rem;
  }

  .fc-intro__label {
    margin-top: 4.8rem;
  }

  .fc-meta {
    gap: 0;
    padding-top: 0;
  }

  .fc-meta > div {
    padding: 1.6rem 0;
  }

  .fc-meta > div + div {
    border-top: 1px solid rgba(11, 11, 11, 0.16);
  }

  .fc-meta dd {
    font-size: 1.6rem;
    margin-top: 0.4rem;
  }

  .fc-display {
    margin: 1.2rem 0 2.8rem;
  }

  /* Two numbers a row instead of one: half the scrolling. */
  .fc-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .fc-stat {
    min-height: 15rem;
  }

  .fc-stat__value {
    font-size: min(6.4rem, 38cqi);
  }

  .fc-tables {
    margin-top: 4.8rem;
  }

  .fc-split {
    gap: 0;
    margin-bottom: 3.2rem;
  }

  .fc-step__row {
    gap: 0.3rem 1.2rem;
    grid-template-columns: 2rem minmax(0, 1fr) 1.6rem;
    padding: 1.5rem 0.8rem;
  }

  .fc-step__note {
    grid-column: 2;
    grid-row: 2;
  }

  .fc-step__arrow {
    grid-column: 3;
    grid-row: 1;
  }
}

.is-open .fc-step__note {
  color: rgba(11, 11, 11, 0.92);
}

@media (max-width: 1023px) {
  /* Keeps each film's name with its own picture. */
  .fc-films {
    row-gap: 3.2rem;
  }

  .fc-film--main {
    margin-bottom: 0;
  }
}

@media (max-width: 767px) {
  .fc-step__row:hover .fc-step__title,
  .is-open .fc-step__title {
    transform: none;
  }
}

/* Phone and tablet have no hover to show a row opens, so it carries a plus
   (a cross while open, as in Production scope) and answers the finger. */
.fc-hint {
  display: none;
}

@media (max-width: 1023px) {
  .fc-hint {
    color: var(--c-ink);
    display: block;
    font-weight: 600;
    padding-top: 0.8rem;
  }

  .fc-step__row {
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  .fc-step__row:active {
    background-color: var(--c-canvas);
  }

  .fc-step__arrow {
    align-self: center;
    font-size: 0;
    height: 1.8rem;
    justify-self: end;
    width: 1.8rem;
  }

  .is-open .fc-step__arrow {
    opacity: 1;
    transform: rotate(45deg);
  }

  .fc-step__arrow::before,
  .fc-step__arrow::after {
    background: currentColor;
    content: '';
    height: 0.2rem;
    left: 0;
    position: absolute;
    right: 0;
    top: calc(50% - 0.1rem);
  }

  .fc-step__arrow::after {
    transform: rotate(90deg);
  }
}

@media (max-width: 767px) {
  .fc-step__row {
    grid-template-columns: 2rem minmax(0, 1fr) 1.8rem;
  }

  .fc-step__arrow {
    grid-row: 1 / 3;
  }
}
</style>
