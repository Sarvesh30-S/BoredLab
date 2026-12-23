<script setup lang="ts">
import gsap from 'gsap'
import type { ProjectCaseStudy } from '~/data/projects'
import { filmSlotId, findFilm, type WorkFilm } from '~/data/work-films'
import { ECLIPSE_SOLAIRE_PROCESS } from '~/data/process/eclipse-solaire'

const props = defineProps<{
  project: ProjectCaseStudy
}>()

const p = ECLIPSE_SOLAIRE_PROCESS

const pad = (n: number) => String(n).padStart(2, '0')

const filmMetaOverrides: Record<number, { t: string; c: string; duration: string; cover?: string }> = {
  0: { t: 'Brand Film: Online Cut', c: 'Two Pop Changes Everything', duration: '00:44' },
  1: { t: 'Vertical Concept 01', c: 'Blush Pop by Rebloom', duration: '00:29' },
  2: { t: 'Vertical Concept 02', c: 'From Vanity to Daylight', duration: '00:28' },
  3: { t: 'Active', c: 'SPF 50, feather-light texture', duration: '00:30', cover: '/media/work/eclipse-solaire/eclipse-active-poster.jpg' },
  4: { t: 'Aqua Fusion', c: 'Tinted SPF 50, dewy finish', duration: '00:37', cover: '/media/work/eclipse-solaire/eclipse-aqua-fusion-poster.jpg' },
}

const activeFilmIndex = ref<number | null>(null)
const resolvedFilms = computed(() =>
  props.project.films
    .map((file) => findFilm(file))
    .filter((f): f is WorkFilm => !!f)
    .map((film, idx) => {
      const meta = filmMetaOverrides[idx]
      const aspectLabel = film.width >= film.height ? '16:9' : '9:16'
      const duration = meta?.duration || '00:30'
      const title = meta?.t || film.file.split('/').pop()?.replace(/\.[^.]+$/, '') || `Film ${idx + 1}`
      const subtitle = meta?.c || (aspectLabel === '16:9' ? 'Horizontal Film' : 'Vertical Concept')
      return {
        n: pad(idx + 1),
        slotId: filmSlotId(film.file),
        title,
        subtitle,
        aspectLabel,
        duration,
        /** Held over the film until Play, for films with a plain first frame */
        cover: meta?.cover,
        metaLabel: `${aspectLabel} · ${duration}`,
        isHorizontal: film.width >= film.height,
      }
    }),
)
const mainFilm = computed(() => resolvedFilms.value[0])
const verticalFilms = computed(() => resolvedFilms.value.slice(1))

const totalRuntime = computed(() => {
  const seconds = resolvedFilms.value.reduce((sum, f) => {
    const [m = 0, s = 0] = f.duration.split(':').map(Number)
    return sum + m * 60 + s
  }, 0)
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
})

const filmSummaries = computed(() =>
  resolvedFilms.value.map((f) => ({
    n: f.n,
    t: f.title,
    c: f.subtitle,
    m: f.metaLabel,
  })),
)

const totalStoryboardFrames = p.storyboard.reduce((sum, s) => sum + s.frames.length, 0)

const stats = computed(() => {
  const films = resolvedFilms.value
  const hCount = films.filter((f) => f.isHorizontal).length
  const vCount = films.filter((f) => !f.isHorizontal).length
  const breakdown = `${hCount} brand film${hCount === 1 ? '' : 's'}, ${vCount} vertical${vCount === 1 ? '' : 's'}`
  return [
    { v: pad(films.length), l: 'Films delivered', n: breakdown },
    { v: pad(totalStoryboardFrames), l: 'Storyboard frames', n: `across ${p.storyboard.length} scenes` },
    { v: pad(p.casting.options.length), l: 'Characters cast', n: `Character ${p.casting.selected} selected` },
    {
      v: pad(p.wardrobe.looks.length + p.vertical.looks.length),
      l: 'Wardrobe looks',
      n: `${p.wardrobe.looks.length} final + ${p.vertical.looks.length} for the vertical`,
    },
    { v: pad(p.locations.items.length), l: 'Locations', n: 'each built grey and in bloom' },
    { v: '72', l: 'Pages of approval sheets', n: 'in 5 decks' },
  ]
})

const sheets = [
  { n: '01', t: 'Concept, Script & Storyboard', c: 'Two Pop Changes Everything', m: '19 pages' },
  { n: '02', t: 'Character Sheet', c: '5 character options', m: '15 pages' },
  { n: '03', t: 'Final Looks', c: '4 looks on Character 02', m: '5 pages' },
  { n: '04', t: 'Location & Prop Sheet', c: '6 locations, 2 props', m: '10 pages' },
  { n: '05', t: 'Vertical Character Sheet', c: 'From Vanity to Daylight', m: '23 pages' },
]

const processIndex = computed(() => [
  { n: '01', t: 'Brief', d: 'The product, the ask, the challenge', id: 'ch-brief' },
  { n: '02', t: 'Concept & Script', d: `1 idea · ${p.concept.rules.length} colour rules · ${p.storyboard.length}-beat script`, id: 'ch-concept' },
  { n: '03', t: 'Storyboard', d: `${p.storyboard.length} scenes · ${totalStoryboardFrames} frames`, id: 'ch-storyboard' },
  { n: '04', t: 'Casting', d: `${p.casting.options.length} characters · 1 selected`, id: 'ch-casting' },
  { n: '05', t: 'Wardrobe', d: `13 developed · ${p.wardrobe.looks.length} final looks`, id: 'ch-wardrobe' },
  { n: '06', t: 'Locations', d: `${p.locations.items.length} sets · grey and bloom · 1 master pink`, id: 'ch-locations' },
  { n: '07', t: 'Props', d: 'The parked car · the pink digicam', id: 'ch-props' },
  { n: '08', t: 'Vertical Concept', d: `${p.vertical.title} · ${p.vertical.looks.length} looks`, id: 'ch-vertical' },
  { n: '09', t: 'Generation & Delivery', d: `Scene generation · post · ${resolvedFilms.value.length} films`, id: 'ch-delivery' },
])

const ruleSwatches: Record<string, { bg: string; dot: string }> = {
  grey: { bg: '#d6d6d6', dot: 'transparent' },
  dot: { bg: '#d6d6d6', dot: '#E7C6CA' },
  half: { bg: 'linear-gradient(90deg, #E7C6CA 50%, #d6d6d6 50%)', dot: 'transparent' },
  pink: { bg: '#E7C6CA', dot: 'transparent' },
  pass: { bg: 'linear-gradient(90deg, #E7C6CA 62%, #d6d6d6 62%)', dot: '#E7C6CA' },
}

const deliveryStills = [
  '/media/work/eclipse-solaire/eclipse-online-cut-still-01.jpg',
  '/media/work/eclipse-solaire/eclipse-online-cut-still-02.jpg',
  '/media/work/eclipse-solaire/eclipse-online-cut-still-03.jpg',
]

/** Chapters stay open until their own row is clicked again. */
const openChapters = ref<string[]>([])
const { holdRow } = useAccordionAnchor()
const toggleChapter = (id: string, event: MouseEvent) => {
  const opening = !openChapters.value.includes(id)
  holdRow(event.currentTarget as HTMLElement, opening)
  openChapters.value = opening
    ? [...openChapters.value, id]
    : openChapters.value.filter((open) => open !== id)
}

const onDropBeforeEnter = (el: Element) => {
  const htmlEl = el as HTMLElement
  gsap.killTweensOf(htmlEl)
  htmlEl.style.overflow = 'hidden'
  htmlEl.style.height = '0px'
  htmlEl.style.opacity = '0'
  htmlEl.style.clipPath = 'inset(0 0 100% 0)'
}

const onDropEnter = (el: Element, done: () => void) => {
  const htmlEl = el as HTMLElement
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    htmlEl.style.height = ''
    htmlEl.style.opacity = ''
    htmlEl.style.clipPath = ''
    htmlEl.style.overflow = ''
    done()
    return
  }

  const targetHeight = htmlEl.scrollHeight
  const panel = htmlEl.querySelector('.ec-accordion-panel')
  const items = panel
    ? Array.from(
        panel.querySelectorAll(
          ':scope > h2, :scope > p, :scope > .ec-brief-grid > *, :scope > .ec-three-col > *, :scope > .ec-rules-grid, :scope > .ec-script-table, :scope > .ec-sb-tabs, :scope > .ec-sb-grid > *, :scope > .ec-cast-grid > *, :scope > .ec-wardrobe-grid, :scope > .ec-loc-grid > *, :scope > .ec-props-grid > *, :scope > .ec-delivery-stills > *, :scope > .ec-quote-banner, :scope > .ec-head-split',
        ),
      )
    : []

  if (items.length) {
    gsap.set(items, { y: 24, opacity: 0, scale: 0.985 })
  }

  const tl = gsap.timeline({
    onComplete: () => {
      htmlEl.style.height = ''
      htmlEl.style.overflow = ''
      htmlEl.style.clipPath = ''
      htmlEl.style.opacity = ''
      if (items.length) gsap.set(items, { clearProps: 'transform,opacity' })
      done()
    },
  })

  tl.to(
    htmlEl,
    {
      height: targetHeight,
      opacity: 1,
      clipPath: 'inset(0 0 0% 0)',
      duration: 0.62,
      ease: 'power4.out',
    },
    0,
  )

  if (items.length) {
    tl.to(
      items,
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.56,
        stagger: 0.045,
        ease: 'power3.out',
      },
      0.1,
    )
  }
}

const onDropAfterEnter = (el: Element) => {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = ''
  htmlEl.style.overflow = ''
  htmlEl.style.clipPath = ''
  htmlEl.style.opacity = ''
}

const onDropBeforeLeave = (el: Element) => {
  const htmlEl = el as HTMLElement
  gsap.killTweensOf(htmlEl)
  htmlEl.style.overflow = 'hidden'
  htmlEl.style.height = `${htmlEl.scrollHeight}px`
  htmlEl.style.opacity = '1'
  htmlEl.style.clipPath = 'inset(0 0 0% 0)'
}

const onDropLeave = (el: Element, done: () => void) => {
  const htmlEl = el as HTMLElement
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    done()
    return
  }

  gsap.to(htmlEl, {
    height: 0,
    opacity: 0,
    clipPath: 'inset(0 0 100% 0)',
    duration: 0.42,
    ease: 'power3.inOut',
    onComplete: done,
  })
}
</script>

<template>
  <div class="ec-study">
    <!-- Intro / Behind the lab -->
    <section id="case-intro" class="ec-wrap ec-intro">
      <h2 class="ec-lead">{{ project.intro }}</h2>
      <p class="ec-eyebrow">/ Behind the lab</p>
      <div class="ec-meta-grid">
        <div>
          <p class="ec-meta-label">Assignment</p>
          <p class="ec-meta-val">{{ project.assignment }}</p>
        </div>
        <div>
          <p class="ec-meta-label">What we created</p>
          <p class="ec-meta-val">{{ project.created }}</p>
        </div>
        <div>
          <p class="ec-meta-label">Our approach</p>
          <p class="ec-meta-val">{{ project.approach }}</p>
        </div>
        <div>
          <p class="ec-meta-label">Client</p>
          <p class="ec-meta-val">
            {{ project.client }}<br />
            <span class="ec-muted">Matte Effect | Blush Pop, SPF 55 tinted sunscreen<br />Active, SPF 50<br />Aqua Fusion, SPF 50 tinted sunscreen</span>
          </p>
        </div>
      </div>
    </section>

    <!-- At a glance: The Output -->
    <section class="ec-wrap ec-section">
      <p class="ec-eyebrow">/ At a glance</p>
      <h2 class="ec-display">The Output</h2>
      <div class="ec-stats-grid">
        <div v-for="s in stats" :key="s.l" class="ec-stat">
          <span class="ec-stat__num">{{ s.v }}</span>
          <span class="ec-stat__label">{{ s.l }}</span>
          <span class="ec-stat__note">{{ s.n }}</span>
        </div>
      </div>

      <div class="ec-tables-grid">
        <div>
          <p class="ec-table-head">
            <span class="ec-meta-label">The films</span>
            <span>{{ totalRuntime }} total</span>
          </p>
          <div v-for="f in filmSummaries" :key="f.n" class="ec-table-row">
            <span class="ec-muted">{{ f.n }}</span>
            <span class="ec-table-row__title">
              {{ f.t }}<br />
              <span class="ec-muted ec-table-row__sub">{{ f.c }}</span>
            </span>
            <span class="ec-eyebrow">{{ f.m }}</span>
          </div>
        </div>

        <div>
          <p class="ec-table-head">
            <span class="ec-meta-label">Approval sheets</span>
            <span>72 pages</span>
          </p>
          <div v-for="s in sheets" :key="s.n" class="ec-table-row">
            <span class="ec-muted">{{ s.n }}</span>
            <span class="ec-table-row__title">
              {{ s.t }}<br />
              <span class="ec-muted ec-table-row__sub">{{ s.c }}</span>
            </span>
            <span class="ec-eyebrow">{{ s.m }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- The Campaign: The Films -->
    <section class="ec-wrap ec-section">
      <p class="ec-eyebrow">/ The campaign</p>
      <h2 class="ec-display">The Films</h2>
      <div class="ec-films-grid">
        <figure v-if="mainFilm" class="ec-film-hero">
          <div class="ec-film-frame ec-film-frame--16x9">
            <MediaSlot
              :slot-id="mainFilm.slotId"
              :autoplay="activeFilmIndex === 0"
              :autoplay-in-view="false"
              :controls="activeFilmIndex === 0"
              :muted="activeFilmIndex !== 0"
            />
            <button
              v-if="activeFilmIndex !== 0"
              type="button"
              class="ec-play-btn"
              @click="activeFilmIndex = 0"
            >
              ▶ Play
            </button>
          </div>
          <figcaption class="ec-film-cap">
            <span>01 / {{ pad(resolvedFilms.length) }}</span>
            <span>{{ mainFilm.aspectLabel }} · {{ mainFilm.duration }}</span>
          </figcaption>
          <span class="ec-film-name">{{ mainFilm.title }}</span>
        </figure>

        <figure v-for="(vf, idx) in verticalFilms" :key="vf.slotId" class="ec-film-vert">
          <div class="ec-film-frame ec-film-frame--9x16">
            <MediaSlot
              :slot-id="vf.slotId"
              :autoplay="activeFilmIndex === idx + 1"
              :autoplay-in-view="false"
              :controls="activeFilmIndex === idx + 1"
              :muted="activeFilmIndex !== idx + 1"
            />
            <img v-if="vf.cover && activeFilmIndex !== idx + 1" :src="vf.cover" alt="" class="ec-film-cover" loading="lazy" />
            <button
              v-if="activeFilmIndex !== idx + 1"
              type="button"
              class="ec-play-btn ec-play-btn--sm"
              @click="activeFilmIndex = idx + 1"
            >
              ▶ Play
            </button>
          </div>
          <figcaption class="ec-film-cap">
            <span>{{ pad(idx + 2) }} / {{ pad(resolvedFilms.length) }}</span>
            <span>{{ vf.aspectLabel }} · {{ vf.duration }}</span>
          </figcaption>
          <span class="ec-film-name">{{ vf.title }}</span>
        </figure>

        <div class="ec-films-overview">
          <h3 class="ec-meta-label">Overview</h3>
          <p class="ec-films-overview__copy">{{ project.overview }}</p>
        </div>
      </div>
    </section>

    <!-- How it was made: The Process Index -->
    <section class="ec-wrap ec-section">
      <p class="ec-eyebrow">/ How it was made</p>
      <div class="ec-head-split">
        <h2 class="ec-display">The Process</h2>
        <p class="ec-head-split__copy">
          Every frame of the film was designed, cast, dressed and approved before a single shot was generated. Here is every stage, in order.
          <span class="ec-hint">Tap any stage to see inside.</span>
        </p>
      </div>
      <div class="ec-index-list">
        <div
          v-for="item in processIndex"
          :key="item.id"
          :id="item.id"
          class="ec-index-item"
        >
          <button
            type="button"
            class="ec-index-row"
            :class="{ 'is-open': openChapters.includes(item.id) }"
            :aria-expanded="openChapters.includes(item.id)"
            @click="toggleChapter(item.id, $event)"
          >
            <span class="ec-index-row__num">{{ item.n }}</span>
            <span class="ec-index-row__title">{{ item.t }}</span>
            <span class="ec-index-row__desc">{{ item.d }}</span>
            <span class="ec-index-row__arrow">→</span>
          </button>

          <Transition
            :css="false"
            @before-enter="onDropBeforeEnter"
            @enter="onDropEnter"
            @after-enter="onDropAfterEnter"
            @before-leave="onDropBeforeLeave"
            @leave="onDropLeave"
          >
            <div v-if="openChapters.includes(item.id)" class="ec-accordion-body">
            <div v-if="item.id === 'ch-brief'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>01 · Understand the brief</span>
        <span>TBL/ES/BRIEF</span>
      </div>
      <h2 class="ec-h2">The Brief</h2>
      <div class="ec-brief-grid">
        <div>
          <p class="ec-eyebrow ec-muted">The product</p>
          <p class="ec-brief-copy">Matte Effect | Blush Pop: an SPF 55 sunscreen with a pink tint, for oily and sensitive skin. A sunscreen and a blush in one tube.</p>
        </div>
        <div>
          <p class="ec-eyebrow ec-muted">The ask</p>
          <p class="ec-brief-copy">A horizontal brand film of about 30 seconds, plus vertical creative concepts for social.</p>
        </div>
        <div>
          <p class="ec-eyebrow ec-muted">The challenge</p>
          <p class="ec-brief-copy">Most sunscreen films argue protection. Most tinted-skincare films stop at a before-and-after of the face. This one had to feel different.</p>
        </div>
        <div>
          <p class="ec-eyebrow ec-muted">Deliverables</p>
          <p class="ec-brief-copy">1 brand film, 16:9 online cut<br />2 vertical concepts, 9:16<br />2 vertical product films, 9:16</p>
        </div>
      </div>
</div>
<div v-if="item.id === 'ch-concept'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>02 · Build the idea</span>
        <span>TBL/ES/CONCEPT_SCRIPT.PDF</span>
      </div>
      <h2 class="ec-h2 ec-h2--tight">Concept &amp; Script</h2>
      <p class="ec-subhead">“{{ p.concept.title }}” · {{ p.concept.format }}</p>
      <p class="ec-big-statement">
        Two dots of colour, and the whole world blushes.
      </p>

      <div class="ec-three-col">
        <div class="ec-rule-col">
          <p class="ec-eyebrow">Overview</p>
          <p class="ec-body-copy">{{ p.concept.overview }}</p>
        </div>
        <div class="ec-rule-col">
          <p class="ec-eyebrow">The idea</p>
          <p class="ec-body-copy">{{ p.concept.idea }}</p>
        </div>
        <div class="ec-rule-col">
          <p class="ec-eyebrow">Why it lands</p>
          <p class="ec-body-copy">{{ p.concept.why }}</p>
        </div>
      </div>

      <p class="ec-meta-label ec-mb-16">Colour rules</p>
      <div class="ec-rules-grid">
        <div v-for="(r, idx) in p.concept.rules" :key="r.term" class="ec-rule-card">
          <div
            class="ec-rule-card__swatch"
            :style="{ background: ruleSwatches[r.swatch ?? 'grey']?.bg }"
          >
            <span
              class="ec-rule-card__dot"
              :style="{ background: ruleSwatches[r.swatch ?? 'grey']?.dot }"
            />
          </div>
          <span class="ec-eyebrow">{{ String(idx + 1).padStart(2, '0') }}</span>
          <span class="ec-rule-card__title">{{ r.term }}</span>
          <span class="ec-rule-card__text">{{ r.text }}</span>
          <span v-if="r.scenes?.length" class="ec-rule-card__scenes">Scenes {{ r.scenes.join(', ') }}</span>
        </div>
      </div>

      <p class="ec-meta-label ec-mb-16">Script: 9 beats in 30 seconds</p>
      <div class="ec-script-table">
        <div v-for="sc in p.storyboard" :key="`scr-${sc.n}`" class="ec-script-row">
          <span class="ec-script-row__tc">{{ sc.tc }}</span>
          <span class="ec-script-row__title">{{ sc.n }} · {{ sc.title }}</span>
          <span class="ec-script-row__action">{{ sc.frames[0]?.text }}</span>
          <span class="ec-script-row__colour">{{ sc.colour }}</span>
        </div>
      </div>
</div>
<div v-if="item.id === 'ch-storyboard'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>03 · Design the visual world</span>
        <span>TBL/ES/STORYBOARD.PDF</span>
      </div>
      <div class="ec-head-split ec-mt-24">
        <h2 class="ec-h2 ec-m-0">Storyboard</h2>
        <p class="ec-head-split__copy">
          Nine scenes, 22 frames. Drawn in pencil with only the blush pink painted in, so the colour shift was approved before anything was generated.
        </p>
      </div>

      <div class="ec-sb-list">
        <div v-for="sc in p.storyboard" :key="`sb-${sc.n}`" class="ec-sb-scene">
          <div class="ec-sb-scene__meta">
            <span class="ec-eyebrow">Scene {{ sc.n }} · {{ sc.tc }}</span>
            <span class="ec-sb-scene__title">{{ sc.title }}</span>
            <span class="ec-sb-scene__colour">
              <span class="ec-blush-dot" />{{ sc.colour }}
            </span>
          </div>
          <div class="ec-sb-scene__frames">
            <figure v-for="f in sc.frames" :key="f.id" class="ec-sb-frame">
              <img :src="f.src" :alt="`Storyboard frame ${f.id}`" loading="lazy" />
              <figcaption>
                <b>{{ f.id }}</b> {{ f.text }}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
</div>
<div v-if="item.id === 'ch-casting'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>04 · Design the character</span>
        <span>TBL/ES/CHARACTER_SHEET.PDF</span>
      </div>
      <div class="ec-head-split ec-mt-24">
        <h2 class="ec-h2 ec-m-0">Casting</h2>
        <p class="ec-head-split__copy">{{ p.casting.note }}</p>
      </div>

      <div class="ec-cast-grid">
        <figure v-for="c in p.casting.options" :key="c.n" class="ec-cast-card">
          <div class="ec-cast-card__img" :class="{ 'is-selected': c.n === p.casting.selected }">
            <img :src="c.src" :alt="`Character ${c.n}`" loading="lazy" />
            <span class="ec-tag" :class="{ 'is-accent': c.n === p.casting.selected }">
              {{ c.n === p.casting.selected ? 'Selected' : `Option ${c.n}` }}
            </span>
          </div>
          <span class="ec-eyebrow">Character {{ c.n }}</span>
          <span class="ec-cast-card__title">{{ c.title }}</span>
          <span class="ec-cast-card__traits">{{ c.traits }}</span>
        </figure>
      </div>

      <div class="ec-two-sheets">
        <figure v-for="sh in p.casting.sheets" :key="sh.caption" class="ec-sheet-fig">
          <img :src="sh.src" :alt="sh.caption" loading="lazy" />
          <figcaption class="ec-eyebrow">{{ sh.caption }}</figcaption>
        </figure>
      </div>
</div>
<div v-if="item.id === 'ch-wardrobe'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>05 · Design every costume</span>
        <span>TBL/ES/FINAL_LOOKS.PDF</span>
      </div>
      <div class="ec-head-split ec-mt-24">
        <h2 class="ec-h2 ec-m-0">Wardrobe</h2>
        <p class="ec-head-split__copy">{{ p.wardrobe.note }}</p>
      </div>

      <div class="ec-looks-list">
        <div v-for="l in p.wardrobe.looks" :key="l.n" class="ec-look-row">
          <img :src="l.src" :alt="`Look ${l.n}: ${l.name}`" class="ec-look-row__img" loading="lazy" />
          <div class="ec-look-row__info">
            <span class="ec-eyebrow">Look {{ l.n }} / 13 · {{ l.mood }}</span>
            <span class="ec-look-row__name">{{ l.name }}</span>
            <span class="ec-look-row__line">{{ l.line }}</span>
            <div class="ec-look-row__pieces">
              <p v-for="piece in l.pieces" :key="piece">{{ piece }}</p>
            </div>
            <span class="ec-eyebrow ec-muted">Front · Back · Portrait</span>
          </div>
        </div>
      </div>
</div>
<div v-if="item.id === 'ch-locations'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>06 · Design every location</span>
        <span>TBL/ES/LOCATION_SHEET.PDF</span>
      </div>
      <h2 class="ec-h2 ec-h2--tight">Locations</h2>
      <p class="ec-loc-lead">{{ p.locations.line }}</p>
      <p class="ec-loc-sub">
        So every set had to exist twice: a pale, desaturated start state and the blush-pink end state, all graded to one measured master pink.
      </p>

      <div class="ec-swatches-grid">
        <div class="ec-swatch ec-swatch--master" :style="{ background: p.locations.master.hex }">
          <span class="ec-swatch__label">Master blush</span>
          <span>{{ p.locations.master.hex }}</span>
        </div>
        <div v-for="w in p.locations.swatches" :key="w.label" class="ec-swatch" :style="{ background: w.hex }">
          <span class="ec-swatch__label">{{ w.label }}</span>
          <span>{{ w.hex }}</span>
        </div>
      </div>

      <div class="ec-locs-list">
        <div v-for="lo in p.locations.items" :key="lo.n" class="ec-loc-item">
          <div class="ec-loc-item__head">
            <span class="ec-loc-item__title">
              <span class="ec-eyebrow">LOC {{ lo.n }} · {{ lo.type }}</span>
              {{ lo.name }}
            </span>
            <span class="ec-eyebrow">{{ lo.scenes }}</span>
          </div>

          <div class="ec-loc-item__plates">
            <figure class="ec-plate">
              <img :src="lo.mono" :alt="`${lo.name}, start state`" loading="lazy" />
              <span class="ec-tag">Start state</span>
            </figure>
            <figure class="ec-plate">
              <img :src="lo.bloom" :alt="`${lo.name}, full bloom`" loading="lazy" />
              <span class="ec-tag is-blush">Full bloom</span>
            </figure>
          </div>

          <div class="ec-loc-item__notes">
            <div>
              <p class="ec-eyebrow">The set</p>
              <p class="ec-loc-note">{{ lo.about }}</p>
            </div>
            <div>
              <p class="ec-eyebrow">How the colour arrives</p>
              <p v-for="a in lo.arrival" :key="a" class="ec-loc-note">→ {{ a }}</p>
            </div>
            <div>
              <p class="ec-eyebrow">Direction</p>
              <p class="ec-loc-note">{{ lo.direction }}</p>
              <p class="ec-loc-hex">
                <span class="ec-loc-hex__box" :style="{ background: lo.hex }" />
                {{ lo.hex }}
              </p>
            </div>
          </div>
        </div>
      </div>
</div>
<div v-if="item.id === 'ch-props'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>07 · Design the props</span>
        <span>TBL/ES/LOCATION_SHEET.PDF</span>
      </div>
      <h2 class="ec-h2">Props</h2>

      <div v-if="p.props[0]?.compare" class="ec-loc-item__plates">
        <figure class="ec-plate">
          <img :src="p.props[0].compare.mono" alt="Parked car, white colourway" loading="lazy" />
          <span class="ec-tag">Start state</span>
        </figure>
        <figure class="ec-plate">
          <img :src="p.props[0].compare.bloom" alt="Parked car, pink colourway" loading="lazy" />
          <span class="ec-tag is-blush">Full bloom</span>
        </figure>
      </div>
      <div v-if="p.props[0]" class="ec-prop-row">
        <span class="ec-eyebrow">{{ p.props[0].n }}</span>
        <span class="ec-prop-row__name">
          {{ p.props[0].name }}<br />
          <span class="ec-eyebrow">{{ p.props[0].where }}</span>
        </span>
        <span class="ec-prop-row__text">{{ p.props[0].text }}</span>
      </div>

      <img
        v-if="p.props[1]?.src"
        :src="p.props[1].src"
        alt="Pink digicam four-view turnaround"
        class="ec-prop-digicam"
        loading="lazy"
      />
      <div v-if="p.props[1]" class="ec-prop-row ec-prop-row--last">
        <span class="ec-eyebrow">{{ p.props[1].n }}</span>
        <span class="ec-prop-row__name">
          {{ p.props[1].name }}<br />
          <span class="ec-eyebrow">{{ p.props[1].where }}</span>
        </span>
        <span class="ec-prop-row__text">{{ p.props[1].text }}</span>
      </div>
</div>
<div v-if="item.id === 'ch-vertical'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>08 · Vertical concept 02 · 9:16</span>
        <span>TBL/ES/VERTICAL_02_CHARACTER_SHEET.PDF</span>
      </div>
      <div class="ec-head-split ec-mt-24">
        <h2 class="ec-h2 ec-m-0">From Vanity<br />to Daylight</h2>
        <p class="ec-head-split__copy">{{ p.vertical.note }}</p>
      </div>

      <div class="ec-vlooks-grid">
        <figure v-for="v in p.vertical.looks" :key="v.n" class="ec-vlook-card">
          <div class="ec-vlook-card__img" :class="{ 'is-selected': v.n === p.vertical.recommended }">
            <img :src="v.src" :alt="`Vertical look ${v.n}: ${v.name}`" loading="lazy" />
            <span class="ec-tag" :class="{ 'is-accent': v.n === p.vertical.recommended }">
              {{ v.n === p.vertical.recommended ? 'Recommended' : `Option ${v.n}` }}
            </span>
          </div>
          <span class="ec-eyebrow">Look {{ v.n }}</span>
          <span class="ec-vlook-card__name">{{ v.name }}</span>
        </figure>
      </div>

      <p class="ec-vlook-callout">
        <span class="ec-accent-hl">Look 02, Peplum &amp; Denim:</span>
        {{ p.vertical.recommendedNote }}
      </p>

      <div class="ec-two-sheets">
        <figure v-for="sh in p.vertical.sheets" :key="sh.caption" class="ec-sheet-fig">
          <img :src="sh.src" :alt="sh.caption" loading="lazy" />
          <figcaption class="ec-eyebrow">{{ sh.caption }}</figcaption>
        </figure>
      </div>
</div>
<div v-if="item.id === 'ch-delivery'" class="ec-accordion-panel">
<div class="ec-chapter-bar">
        <span>09 · Bring the scenes to life · Review and deliver</span>
        <span>TBL/ES/FINAL</span>
      </div>
      <h2 class="ec-h2">Generation &amp; Delivery</h2>

      <div class="ec-three-col ec-mb-56">
        <div class="ec-rule-col">
          <p class="ec-eyebrow">Scene generation</p>
          <p class="ec-body-copy">The approved boards, characters, looks, location plates and props became the references for every generated shot.</p>
        </div>
        <div class="ec-rule-col">
          <p class="ec-eyebrow">Post-production</p>
          <p class="ec-body-copy">Editing, voice, music, grade and finishing, closing on the pack shot: “Blush Pop. Matte finish. New-gen sunscreen.”</p>
        </div>
        <div class="ec-rule-col">
          <p class="ec-eyebrow">Review &amp; delivery</p>
          <p class="ec-body-copy">Final review, agreed revisions, and delivery in the approved formats: one 16:9 online cut and four 9:16 verticals.</p>
        </div>
      </div>

      <div class="ec-delivery-stills">
        <img v-for="(src, idx) in deliveryStills" :key="src" :src="src" :alt="`Final frame ${idx + 1} from the brand film`" loading="lazy" />
      </div>

      <div class="ec-quote-banner">
        <p class="ec-quote-banner__main">You approve the direction before we build the film.</p>
        <p class="ec-quote-banner__sub">Less ambiguity. Better creative control. Fewer surprises.</p>
      </div>
</div>
          </div>
          </Transition>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ec-study {
  background: var(--c-paper, #f8f8f8);
  color: var(--c-ink, #0b0b0b);
  font-family: var(--font-sans);
  letter-spacing: -0.01em;
  position: relative;
  z-index: 3;
}

.ec-wrap {
  box-sizing: border-box;
  margin: 0 auto;
  max-width: 1440px;
  padding: 0 2.4rem;
}

.ec-intro {
  padding-bottom: 12rem;
  padding-top: 6.4rem;
}

.ec-section {
  padding-bottom: 14rem;
}

.ec-eyebrow {
  font-size: 1.2rem;
  font-weight: 440;
  letter-spacing: 0.02em;
  margin: 0 0 1.6rem;
  text-transform: uppercase;
}

.ec-muted {
  color: rgba(11, 11, 11, 0.55);
}

.ec-mb-16 {
  margin-bottom: 1.6rem;
}

.ec-mb-56 {
  margin-bottom: 5.6rem !important;
}

.ec-mt-24 {
  margin: 2.4rem 0 5.6rem;
}

.ec-m-0 {
  margin: 0 !important;
}

.ec-lead {
  font-size: clamp(3.2rem, 3.8vw, 5.6rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.04;
  margin: 0 0 8rem;
  max-width: 24ch;
}

.ec-meta-grid {
  border-top: 1px solid #0b0b0b;
  display: grid;
  gap: 3.2rem 2.4rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr));
  padding-top: 1.6rem;
}

.ec-meta-label {
  font-size: 1.2rem;
  font-weight: 440;
  margin: 0 0 0.8rem;
  text-transform: uppercase;
}

.ec-meta-val {
  font-size: 2rem;
  line-height: 1.3;
  margin: 0;
}

.ec-display {
  font-size: clamp(5.6rem, 9vw, 14rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.88;
  margin: 0 0 4.8rem;
}

.ec-h2 {
  font-size: clamp(4.8rem, 7.5vw, 11.2rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.9;
  margin: 2.4rem 0 4.8rem;
}

.ec-h2--tight {
  margin-bottom: 1.6rem;
}

.ec-stats-grid {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
}

.ec-stat {
  background: #dddee2;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-height: 22rem;
  padding: 1.4rem;
  transition: background 0.3s ease;
}

.ec-stat:hover {
  background: #fec52d;
}

.ec-stat__num {
  font-size: 8.8rem;
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.85;
  margin-bottom: auto;
}

.ec-stat__label {
  font-size: 1.3rem;
  font-weight: 440;
  text-transform: uppercase;
}

.ec-stat__note {
  color: rgba(11, 11, 11, 0.55);
  font-size: 1.2rem;
}

.ec-tables-grid {
  display: grid;
  gap: 4.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 48rem), 1fr));
  margin-top: 7.2rem;
}

.ec-table-head {
  display: flex;
  font-size: 1.2rem;
  font-weight: 440;
  justify-content: space-between;
  margin: 0;
  padding-bottom: 1rem;
  text-transform: uppercase;
}

.ec-table-row {
  align-items: baseline;
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  display: grid;
  gap: 1.2rem;
  grid-template-columns: 4rem 1fr auto;
  padding: 1.4rem 0;
}

.ec-table-row__title {
  font-size: 1.8rem;
}

.ec-table-row__sub {
  font-size: 1.4rem;
}

.ec-films-grid {
  align-items: end;
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 32rem), 1fr));
}

.ec-film-hero {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  grid-column: 1 / -1;
  margin: 0 0 1.6rem;
}

.ec-film-vert {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin: 0;
}

.ec-film-frame {
  background: #111;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.ec-film-frame--16x9 {
  aspect-ratio: 16 / 9;
}

.ec-film-frame--9x16 {
  aspect-ratio: 9 / 16;
}

.ec-film-cover {
  height: 100%;
  inset: 0;
  object-fit: cover;
  position: absolute;
  width: 100%;
  z-index: 3;
}

.ec-play-btn {
  background: transparent;
  border: 0;
  color: #f8f8f8;
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 2.6rem;
  font-weight: 500;
  left: 50%;
  padding: 1.4rem 2.4rem;
  position: absolute;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.65);
  top: 50%;
  transform: translate(-50%, -50%);
  transition: transform 0.25s ease, opacity 0.25s ease;
  z-index: 4;
}

.ec-play-btn--sm {
  font-size: 1.8rem;
  padding: 1rem 1.8rem;
}

.ec-play-btn:hover {
  transform: translate(-50%, -50%) scale(1.05);
}

.ec-film-cap {
  display: flex;
  font-size: 1.2rem;
  font-weight: 440;
  justify-content: space-between;
  text-transform: uppercase;
}

.ec-film-name {
  font-size: 2.2rem;
}

.ec-films-overview {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  justify-content: flex-end;
  padding: 0 0 7.2rem 1.6rem;
}

.ec-films-overview__copy {
  font-size: 2.2rem;
  line-height: 1.35;
  margin: 0;
}

.ec-head-split {
  align-items: flex-end;
  display: flex;
  flex-wrap: wrap;
  gap: 2.4rem;
  justify-content: space-between;
  margin-bottom: 4.8rem;
}

.ec-head-split__copy {
  font-size: 1.9rem;
  line-height: 1.4;
  margin: 0;
  max-width: 46rem;
}

.ec-index-list {
  border-top: 1px solid #0b0b0b;
}

.ec-index-row {
  align-items: baseline;
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
  display: grid;
  font-family: var(--font-sans);
  gap: 1.6rem;
  grid-template-columns: 7rem minmax(0, 1fr) minmax(0, 1.2fr) 4rem;
  overflow: hidden;
  padding: 1.8rem 1.2rem;
  position: relative;
  text-align: left;
  width: 100%;
}

.ec-index-row::before {
  background: #fec52d;
  content: '';
  inset: 0;
  position: absolute;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 0;
}

.ec-index-row > * {
  position: relative;
  z-index: 1;
}

.ec-index-item {
  border-bottom: 1px solid rgba(11, 11, 11, 0.16);
}

.ec-index-row:hover::before,
.ec-index-row.is-open::before {
  transform: scaleX(1);
}

.ec-index-row__num,
.ec-index-row__title,
.ec-index-row__desc,
.ec-index-row__arrow {
  transition:
    transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.28s ease,
    opacity 0.25s ease;
}

.ec-index-row:hover .ec-index-row__num,
.ec-index-row.is-open .ec-index-row__num {
  transform: translateX(0.4rem);
}

.ec-index-row:hover .ec-index-row__title,
.ec-index-row.is-open .ec-index-row__title {
  transform: translateX(0.8rem);
}

.ec-index-row:hover .ec-index-row__desc,
.ec-index-row.is-open .ec-index-row__desc {
  color: rgba(11, 11, 11, 0.92);
}

.ec-index-row:hover:not(.is-open) .ec-index-row__arrow {
  transform: translateX(0.4rem);
}

.ec-index-row.is-open .ec-index-row__arrow {
  opacity: 0;
}

.ec-accordion-body {
  will-change: height, opacity, transform;
}

.ec-accordion-panel {
  padding: 3.2rem 0 5.6rem;
}

.ec-accordion-panel > .ec-chapter-bar {
  display: none;
}

.ec-accordion-panel > .ec-h2,
.ec-accordion-panel > .ec-head-split {
  margin-top: 0;
}

.ec-index-row__num {
  font-size: 1.2rem;
  font-weight: 440;
}

.ec-index-row__title {
  font-size: clamp(2rem, 2.2vw, 3rem);
  font-weight: 500;
  letter-spacing: -0.03em;
}

.ec-index-row__desc {
  color: rgba(11, 11, 11, 0.65);
  font-size: 1.5rem;
}

.ec-index-row__arrow {
  font-size: 1.4rem;
  text-align: right;
}

.ec-chapter-bar {
  border-top: 1px solid #0b0b0b;
  display: flex;
  font-size: 1.2rem;
  font-weight: 440;
  justify-content: space-between;
  padding-top: 1.2rem;
  text-transform: uppercase;
}

.ec-brief-grid {
  display: grid;
  gap: 3.2rem 2.4rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr));
}

.ec-brief-copy {
  font-size: 1.9rem;
  line-height: 1.4;
  margin: 0;
}

.ec-subhead {
  color: rgba(11, 11, 11, 0.55);
  font-size: 1.3rem;
  font-weight: 440;
  margin: 0 0 5.6rem;
  text-transform: uppercase;
}

.ec-big-statement {
  font-size: clamp(4.2rem, 6.4vw, 9.6rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 0.95;
  margin: 0 0 6.4rem;
  max-width: 18ch;
}

.ec-accent-hl {
  background: #fec52d;
  padding: 0 0.6rem;
}

.ec-three-col {
  display: grid;
  gap: 3.2rem 2.4rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 30rem), 1fr));
  margin-bottom: 9.6rem;
}

.ec-rule-col {
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  padding-top: 1.2rem;
}

.ec-body-copy {
  font-size: 1.7rem;
  line-height: 1.5;
  margin: 0;
}

.ec-rules-grid {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
  margin-bottom: 9.6rem;
}

.ec-rule-card {
  background: #ffffff;
  border: 1px solid rgba(11, 11, 11, 0.1);
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: 1.6rem;
}

.ec-rule-card__swatch {
  height: 11rem;
  position: relative;
}

.ec-rule-card__dot {
  border-radius: 50%;
  height: 2.2rem;
  left: 50%;
  margin: -1.1rem 0 0 -1.1rem;
  position: absolute;
  top: 50%;
  width: 2.2rem;
}

.ec-rule-card__title {
  font-size: 2.2rem;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.ec-rule-card__text {
  color: rgba(11, 11, 11, 0.65);
  font-size: 1.5rem;
  line-height: 1.45;
}

.ec-rule-card__scenes {
  color: rgba(11, 11, 11, 0.55);
  font-size: 1.1rem;
  font-weight: 440;
  margin-top: auto;
  text-transform: uppercase;
}

.ec-script-table {
  border-top: 1px solid #0b0b0b;
}

.ec-script-row {
  align-items: baseline;
  border-bottom: 1px solid rgba(11, 11, 11, 0.16);
  display: grid;
  gap: 2rem;
  grid-template-columns: 13rem minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr);
  padding: 1.8rem 0;
}

.ec-script-row__tc {
  font-size: 1.3rem;
  font-weight: 440;
}

.ec-script-row__title {
  font-size: 2rem;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.ec-script-row__action {
  font-size: 1.5rem;
  line-height: 1.45;
}

.ec-script-row__colour {
  color: rgba(11, 11, 11, 0.55);
  font-size: 1.4rem;
  line-height: 1.45;
}

.ec-sb-list {
  display: flex;
  flex-direction: column;
  gap: 6.4rem;
}

.ec-sb-scene {
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  display: flex;
  flex-wrap: wrap;
  gap: 2.4rem;
  padding-top: 1.6rem;
}

.ec-sb-scene__meta {
  display: flex;
  flex: 1 1 28rem;
  flex-direction: column;
  gap: 0.8rem;
}

.ec-sb-scene__title {
  font-size: 2.8rem;
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.ec-sb-scene__colour {
  color: rgba(11, 11, 11, 0.6);
  font-size: 1.4rem;
  line-height: 1.45;
}

.ec-blush-dot {
  background: #e7c6ca;
  border-radius: 50%;
  display: inline-block;
  height: 1rem;
  margin-right: 0.6rem;
  width: 1rem;
}

.ec-sb-scene__frames {
  display: grid;
  flex: 3 1 60rem;
  gap: 1.6rem 0.8rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 30rem), 1fr));
  min-width: 0;
}

.ec-sb-frame {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin: 0;
}

.ec-sb-frame img {
  aspect-ratio: 16 / 9;
  background: #dddee2;
  display: block;
  object-fit: cover;
  width: 100%;
}

.ec-sb-frame figcaption {
  font-size: 1.4rem;
  line-height: 1.45;
}

.ec-cast-grid {
  display: grid;
  gap: 2.4rem 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 23rem), 1fr));
}

.ec-cast-card {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin: 0;
}

.ec-cast-card__img,
.ec-vlook-card__img {
  position: relative;
}

.ec-cast-card__img.is-selected,
.ec-vlook-card__img.is-selected {
  outline: 2px solid #fec52d;
  outline-offset: 4px;
}

.ec-cast-card__img img {
  aspect-ratio: 3 / 4;
  display: block;
  object-fit: cover;
  object-position: top;
  width: 100%;
}

.ec-cast-card__title {
  font-size: 1.8rem;
}

.ec-cast-card__traits {
  color: rgba(11, 11, 11, 0.55);
  font-size: 1.3rem;
  line-height: 1.45;
}

.ec-tag {
  background: #f8f8f8;
  font-size: 1.1rem;
  font-weight: 500;
  left: 0.8rem;
  padding: 0.3rem 0.8rem;
  position: absolute;
  text-transform: uppercase;
  top: 0.8rem;
}

.ec-tag.is-accent {
  background: #fec52d;
}

.ec-tag.is-blush {
  background: #e7c6ca;
}

.ec-two-sheets {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 48rem), 1fr));
  margin-top: 6.4rem;
}

.ec-sheet-fig {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin: 0;
}

.ec-sheet-fig img {
  aspect-ratio: 4 / 3;
  display: block;
  object-fit: cover;
  width: 100%;
}

.ec-looks-list {
  display: flex;
  flex-direction: column;
  gap: 5.6rem;
}

.ec-look-row {
  align-items: flex-start;
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  display: flex;
  flex-wrap: wrap;
  gap: 2.4rem;
  padding-top: 1.6rem;
}

.ec-look-row__img {
  aspect-ratio: 16 / 9;
  display: block;
  flex: 2 1 56rem;
  min-width: 0;
  object-fit: cover;
  width: 100%;
}

.ec-look-row__info {
  display: flex;
  flex: 1 1 30rem;
  flex-direction: column;
  gap: 1rem;
}

.ec-look-row__name {
  font-size: 3.6rem;
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1;
}

.ec-look-row__line {
  color: rgba(11, 11, 11, 0.6);
  font-size: 1.7rem;
}

.ec-look-row__pieces {
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  margin-top: 0.8rem;
}

.ec-look-row__pieces p {
  border-bottom: 1px solid rgba(11, 11, 11, 0.1);
  font-size: 1.5rem;
  margin: 0;
  padding: 1rem 0;
}

.ec-loc-lead {
  font-size: clamp(2.8rem, 3vw, 4.4rem);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.08;
  margin: 0 0 1.2rem;
  max-width: 26ch;
}

.ec-loc-sub {
  color: rgba(11, 11, 11, 0.6);
  font-size: 1.7rem;
  line-height: 1.5;
  margin: 0 0 4rem;
  max-width: 64rem;
}

.ec-swatches-grid {
  display: grid;
  gap: 0.6rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
  margin-bottom: 7.2rem;
}

.ec-swatch {
  display: flex;
  flex-direction: column;
  font-size: 1.1rem;
  justify-content: space-between;
  min-height: 9.6rem;
  padding: 1rem;
}

.ec-swatch--master {
  grid-column: span 2;
}

.ec-swatch__label {
  font-weight: 500;
  text-transform: uppercase;
}

.ec-locs-list {
  display: flex;
  flex-direction: column;
  gap: 7.2rem;
}

.ec-loc-item {
  border-top: 1px solid rgba(11, 11, 11, 0.16);
  padding-top: 1.6rem;
}

.ec-loc-item__head {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 1.2rem;
  justify-content: space-between;
  margin-bottom: 1.6rem;
}

.ec-loc-item__title {
  display: flex;
  flex-wrap: wrap;
  font-size: 3.4rem;
  font-weight: 500;
  gap: 1.2rem;
  align-items: baseline;
  letter-spacing: -0.03em;
}

.ec-loc-item__plates {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 42rem), 1fr));
}

.ec-plate {
  margin: 0;
  position: relative;
}

.ec-plate img {
  aspect-ratio: 16 / 9;
  display: block;
  object-fit: cover;
  width: 100%;
}

.ec-loc-item__notes {
  display: grid;
  gap: 2.4rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 30rem), 1fr));
  margin-top: 2rem;
}

.ec-loc-note {
  font-size: 1.5rem;
  line-height: 1.5;
  margin: 0 0 0.6rem;
}

.ec-loc-hex {
  align-items: center;
  display: flex;
  font-size: 1.2rem;
  gap: 0.8rem;
  margin: 1.2rem 0 0;
}

.ec-loc-hex__box {
  display: inline-block;
  height: 1.8rem;
  width: 1.8rem;
}

.ec-prop-row {
  align-items: baseline;
  display: grid;
  gap: 1.6rem;
  grid-template-columns: 9rem minmax(0, 1fr) minmax(0, 2fr);
  padding: 1.6rem 0 6.4rem;
}

.ec-prop-row--last {
  padding-bottom: 0;
}

.ec-prop-row__name {
  font-size: 2.6rem;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.ec-prop-row__text {
  font-size: 1.6rem;
  line-height: 1.5;
}

.ec-prop-digicam {
  aspect-ratio: 16 / 9;
  display: block;
  max-width: 90rem;
  object-fit: cover;
  width: 100%;
}

.ec-vlooks-grid {
  display: grid;
  gap: 2.4rem 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
}

.ec-vlook-card {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  margin: 0;
}

.ec-vlook-card__img img {
  aspect-ratio: 9 / 19.5;
  display: block;
  object-fit: cover;
  width: 100%;
}

.ec-vlook-card__name {
  font-size: 1.6rem;
}

.ec-vlook-callout {
  font-size: clamp(2.2rem, 2.4vw, 3.4rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.15;
  margin: 4.8rem 0 2.4rem;
  max-width: 34ch;
}

.ec-delivery-stills {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 30rem), 1fr));
}

.ec-delivery-stills img {
  aspect-ratio: 16 / 9;
  display: block;
  object-fit: cover;
  width: 100%;
}

.ec-quote-banner {
  border-top: 2px solid #fec52d;
  margin-top: 9.6rem;
  padding-top: 2.4rem;
}

.ec-quote-banner__main {
  font-size: clamp(3.2rem, 4.4vw, 6.4rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
  margin: 0;
}

.ec-quote-banner__sub {
  color: rgba(11, 11, 11, 0.6);
  font-size: 2rem;
  margin: 1.2rem 0 0;
}

/* The four verticals share one row, with the overview underneath. */
@media (min-width: 768px) {
  .ec-films-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ec-films-overview {
    grid-column: 1 / -1;
    max-width: 78rem;
    padding: 4rem 0 0;
  }
}

@media (min-width: 1024px) {
  .ec-films-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .ec-index-row,
  .ec-script-row,
  .ec-prop-row {
    grid-template-columns: 1fr;
    gap: 0.8rem;
  }

  .ec-films-overview {
    padding: 2.4rem 0 0;
  }
}

/* Reading order at a glance: bold headings, smaller and softer text under them. */
.ec-meta-label,
.ec-brief-grid .ec-eyebrow,
.ec-rule-col .ec-eyebrow,
.ec-loc-item__notes .ec-eyebrow {
  color: #0b0b0b;
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  margin-bottom: 0.8rem;
  text-transform: none;
}

.ec-table-head {
  align-items: baseline;
}

.ec-table-head .ec-meta-label,
.ec-films-overview .ec-meta-label {
  margin-bottom: 0;
}

.ec-meta-label.ec-mb-16 {
  margin-bottom: 1.6rem;
}

.ec-meta-val,
.ec-brief-copy,
.ec-body-copy,
.ec-loc-note,
.ec-head-split__copy,
.ec-films-overview__copy {
  color: rgba(11, 11, 11, 0.72);
  font-size: 1.7rem;
  line-height: 1.5;
}

.ec-films-overview__copy {
  max-width: 58ch;
}

.ec-stat__label {
  font-size: 1.6rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.15;
  text-transform: none;
}

.ec-stat__note {
  color: rgba(11, 11, 11, 0.65);
  font-size: 1.4rem;
  line-height: 1.3;
}

.ec-table-row__title,
.ec-film-name,
.ec-index-row__title,
.ec-display,
.ec-h2 {
  font-weight: 600;
}

.ec-table-row__sub {
  color: rgba(11, 11, 11, 0.65);
  font-weight: 400;
}

@media (max-width: 767px) {
  .ec-intro {
    padding-bottom: 7.2rem;
    padding-top: 4.8rem;
  }

  .ec-section {
    padding-bottom: 8.8rem;
  }

  .ec-lead {
    margin-bottom: 4.8rem;
  }

  .ec-meta-grid {
    gap: 0;
    padding-top: 0;
  }

  .ec-meta-grid > div {
    padding: 1.6rem 0;
  }

  .ec-meta-grid > div + div {
    border-top: 1px solid rgba(11, 11, 11, 0.16);
  }

  .ec-meta-grid .ec-meta-label {
    margin-bottom: 0.4rem;
  }

  .ec-meta-val {
    font-size: 1.6rem;
  }

  .ec-display {
    margin-bottom: 2.8rem;
  }

  .ec-stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ec-stat {
    min-height: 15rem;
  }

  .ec-stat__num {
    font-size: 6.4rem;
  }

  .ec-tables-grid {
    margin-top: 4.8rem;
  }

  .ec-section > .ec-head-split {
    gap: 0;
    margin-bottom: 3.2rem;
  }

  .ec-index-row {
    gap: 0.3rem 1.2rem;
    grid-template-columns: 2rem minmax(0, 1fr) 1.6rem;
    padding: 1.5rem 0.8rem;
  }

  .ec-index-row__desc {
    grid-column: 2;
    grid-row: 2;
  }

  .ec-index-row__arrow {
    grid-column: 3;
    grid-row: 1;
  }
}

@media (max-width: 1023px) {
  /* Keeps each film's name with its own picture. */
  .ec-films-grid {
    row-gap: 3.2rem;
  }

  .ec-film-hero {
    margin-bottom: 0;
  }
}

@media (max-width: 767px) {
  .ec-index-row:hover .ec-index-row__title,
  .ec-index-row.is-open .ec-index-row__title {
    transform: none;
  }
}

/* Phone and tablet have no hover to show a row opens, so it carries a plus
   (a cross while open, as in Production scope) and answers the finger. */
.ec-hint {
  display: none;
}

@media (max-width: 1023px) {
  .ec-hint {
    color: var(--c-ink);
    display: block;
    font-weight: 600;
    padding-top: 0.8rem;
  }

  .ec-index-row {
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  .ec-index-row:active {
    background-color: var(--c-canvas);
  }

  .ec-index-row__arrow {
    align-self: center;
    font-size: 0;
    height: 1.8rem;
    justify-self: end;
    width: 1.8rem;
  }

  .ec-index-row.is-open .ec-index-row__arrow {
    opacity: 1;
    transform: rotate(45deg);
  }

  .ec-index-row__arrow::before,
  .ec-index-row__arrow::after {
    background: currentColor;
    content: '';
    height: 0.2rem;
    left: 0;
    position: absolute;
    right: 0;
    top: calc(50% - 0.1rem);
  }

  .ec-index-row__arrow::after {
    transform: rotate(90deg);
  }
}

@media (max-width: 767px) {
  .ec-index-row {
    grid-template-columns: 2rem minmax(0, 1fr) 1.8rem;
  }

  .ec-index-row__arrow {
    grid-row: 1 / 3;
  }
}

/* Touch screens keep :hover after a tap: a closed row must not stay yellow. */
@media (hover: none) {
  .ec-index-row:hover:not(.is-open)::before {
    transform: scaleX(0);
  }
}
</style>
