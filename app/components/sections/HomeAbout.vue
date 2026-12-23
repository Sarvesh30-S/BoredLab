<script setup lang="ts">
const sectionRef = ref<HTMLElement | null>(null)
const figsWrapperRef = ref<HTMLElement | null>(null)
const figRefs = ref<HTMLElement[]>([])

const studioPhotos = [
  { slotId: 'IMG-HOME-STUDIO-01' },
  { slotId: 'IMG-HOME-STUDIO-02' },
]

interface StudioStage {
  num: string
  title: string
  summary: string
  specs: string[]
}

const studioStages: StudioStage[] = [
  {
    num: '01',
    title: 'The Film',
    summary: 'Locked narrative architecture, pacing, and world-building before a single frame renders.',
    specs: ['Duration & Shots', 'Locations & Characters'],
  },
  {
    num: '02',
    title: 'The Creative Process',
    summary: 'Scene-by-scene storyboards, look-dev tests, and visual direction approved upfront.',
    specs: ['Concept & Script', 'Storyboard & Previews'],
  },
  {
    num: '03',
    title: 'The Deliverables',
    summary: 'Multi-ratio masters finished in cinema-grade post with zero shoot bottlenecks.',
    specs: ['Approval Milestones', 'Final Formats & Ratios'],
  },
  {
    num: '04',
    title: 'The Commercials',
    summary: 'Localized audio, voiceover, and cutdowns delivered on a predictable studio timeline.',
    specs: ['Audio & Languages', 'Delivery Schedule'],
  },
]

// Each stage opens and closes on its own.
const openStages = ref<number[]>([])
const toggleStage = (idx: number) => {
  openStages.value = openStages.value.includes(idx)
    ? openStages.value.filter((i) => i !== idx)
    : [...openStages.value, idx]
}

const nuxtApp = useNuxtApp()
// The section's height changed: keep the scroll scenes below it in place.
const onStageSettled = (event: TransitionEvent) => {
  if (event.target === event.currentTarget && event.propertyName === 'grid-template-rows') {
    nuxtApp.$ScrollTrigger?.refresh()
  }
}

useScrollTrigger(
  ({ gsap, mm }) => {
    if (!figsWrapperRef.value || figRefs.value.length < 2) return
    const firstFig = figRefs.value[0]
    const lastFig = figRefs.value[figRefs.value.length - 1]
    if (!firstFig || !lastFig) return

    const collage = (first: [gsap.TweenVars, gsap.TweenVars], last: [gsap.TweenVars, gsap.TweenVars]) => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: figsWrapperRef.value,
            start: 'top 102%',
            end: 'top 15%',
            scrub: true,
          },
        })
        .fromTo(firstFig, first[0], { ...first[1], ease: 'power1.inOut' }, 0)
        .fromTo(lastFig, last[0], { ...last[1], ease: 'power1.inOut' }, 0)
    }

    mm.add('(min-width: 1024px)', () => {
      collage(
        [{ xPercent: -45, yPercent: 20, rotate: 4.89 }, { xPercent: 0, yPercent: 0, rotate: 0 }],
        [{ xPercent: 25, yPercent: 0, rotate: 8 }, { xPercent: 45, yPercent: -10, rotate: 4.89 }],
      )
    })
    // Phones: the photos are placed by CSS and only drift, so neither leaves the screen.
    mm.add('(max-width: 1023px)', () => {
      collage(
        [{ xPercent: 0, yPercent: 14, rotate: 2 }, { xPercent: 0, yPercent: 0, rotate: 0 }],
        [{ xPercent: -14, yPercent: 8, rotate: 6 }, { xPercent: 0, yPercent: 0, rotate: 4 }],
      )
    })
  },
  { scope: sectionRef },
)
</script>

<template>
  <section ref="sectionRef" class="home-about">
    <div class="home-about__header gutters">
      <p class="section-title p7 ttu fw440">/ AI FILM STUDIO</p>
      <h2 class="h1 letter-T">The AI Studio</h2>
    </div>

    <div class="home-about__grid grid">
      <div ref="figsWrapperRef" class="home-about__figs">
        <figure
          v-for="(photo, idx) in studioPhotos"
          :key="photo.slotId"
          :ref="(el) => { if (el) figRefs[idx] = el as HTMLElement }"
          class="home-about__fig"
        >
          <MediaSlot :slot-id="photo.slotId" :is-fit="false" />
        </figure>
      </div>

      <div class="home-about__content">
        <h3 class="home-about__head">How we work</h3>
        <div class="p2 home-about__copy">
          <p>
            Every film is directed inside our AI studio environment, storyboarded scene by scene,
            synthesized through custom generative pipelines, and finished with cinema-grade
            post-production. No guesswork, no physical shoot bottlenecks.
          </p>
        </div>

        <div class="director-slate">
          <div class="director-slate__meta p7 ttu fw440">
            <h3 class="home-about__head">Production scope</h3>
            <span>0{{ studioStages.length }} stages</span>
          </div>

          <div
            v-for="(stage, idx) in studioStages"
            :key="stage.num"
            class="slate-row"
            :class="{ 'is-active': openStages.includes(idx) }"
          >
            <button
              type="button"
              class="slate-row__head"
              :aria-expanded="openStages.includes(idx)"
              :aria-controls="`stage-${stage.num}`"
              @click="toggleStage(idx)"
            >
              <span class="slate-row__num p7 fw440">{{ stage.num }}</span>
              <span class="slate-row__title">{{ stage.title }}</span>
              <span class="slate-row__tag p7 ttu fw440">{{ stage.specs[0] }}</span>
              <span class="slate-row__plus" aria-hidden="true" />
            </button>

            <div
              :id="`stage-${stage.num}`"
              class="slate-row__body"
              :inert="!openStages.includes(idx)"
              @transitionend="onStageSettled"
            >
              <div class="slate-row__clip">
                <div class="slate-row__inner">
                  <p class="slate-row__summary p6">{{ stage.summary }}</p>
                  <p class="slate-row__specs p7 ttu fw440">{{ stage.specs.join('  /  ') }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="home-about__quote-wrapper">
          <p class="home-about__quote h5 ttu">
            “WE’RE NOT HERE TO GENERATE MORE CONTENT. WE’RE HERE TO MAKE BETTER FILMS.”
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-about {
  background-color: transparent;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .home-about {
    overflow: visible;
  }
}

.home-about__header {
  background-color: transparent;
  padding-bottom: 15.8rem;
  padding-top: 0.8rem;
}

@media (min-width: 1024px) {
  .home-about__header {
    padding-bottom: 18.51852vw;
    padding-top: 0.46296vw;
  }
}

.section-title {
  color: currentColor;
  display: flex;
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .section-title {
    padding-bottom: 0.92593vw;
  }
}

.home-about__grid {
  background-color: transparent;
}

.home-about__figs {
  grid-column: 2 / span 4;
  position: relative;
}

@media (min-width: 1024px) {
  .home-about__figs {
    grid-column: 1 / span 3;
  }
}

.home-about__fig {
  position: relative;
  width: 100%;
  z-index: 1;
}

.home-about__fig:not(:first-child) {
  left: 0;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 0;
}

@media (max-width: 1023px) {
  .home-about__header {
    padding-bottom: 7.2rem;
  }

  .home-about__figs {
    grid-column: 1 / -1;
  }

  .home-about__fig:first-child {
    margin-top: 5.6rem;
    width: 70%;
  }

  .home-about__fig:not(:first-child) {
    left: auto;
    right: 3.5%;
    width: 64%;
  }
}

.home-about__content {
  grid-column: 1 / span 5;
  padding-top: 8rem;
}

@media (min-width: 1024px) {
  .home-about__content {
    grid-column: 6 / span 4;
    padding-top: unset;
  }
}

.home-about__copy {
  padding-bottom: 6.4rem;
}

@media (min-width: 1024px) {
  .home-about__copy {
    max-width: 37.26852vw;
    padding-bottom: 3.7037vw;
  }
}

.director-slate {
  border-bottom: 1px solid #0b0b0b;
  border-top: 1px solid #0b0b0b;
  position: relative;
}

@media (min-width: 1024px) {
  .director-slate {
    max-width: 37.26852vw;
  }
}

.director-slate__meta {
  align-items: center;
  border-bottom: 1px solid color-mix(in srgb, var(--c-ink) 16%, transparent);
  display: flex;
  justify-content: space-between;
  padding: 1rem 0;
}

.slate-row {
  border-bottom: 1px solid color-mix(in srgb, var(--c-ink) 14%, transparent);
}

.slate-row:last-child {
  border-bottom: 0;
}

.slate-row__head {
  align-items: baseline;
  color: inherit;
  cursor: pointer;
  display: grid;
  gap: 0 1.2rem;
  grid-template-columns: 3.2rem minmax(0, 1fr) 1.4rem;
  padding: 1.6rem 0;
  position: relative;
  text-align: left;
  width: 100%;
}

.slate-row__head::before {
  background: var(--c-signal);
  content: '';
  inset: 0;
  position: absolute;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.5s var(--ease-expo-out);
}

.is-active .slate-row__head::before {
  transform: none;
}

.slate-row__head:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: -2px;
}

.slate-row__head > * {
  position: relative;
  transition: transform 0.5s var(--ease-expo-out);
}

.is-active .slate-row__num,
.is-active .slate-row__title,
.is-active .slate-row__tag {
  transform: translateX(0.8rem);
}

.slate-row__title {
  font-size: 2.4rem;
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.slate-row__tag {
  color: color-mix(in srgb, var(--c-ink) 60%, transparent);
  grid-column: 2;
  grid-row: 2;
  line-height: 1.3;
  margin-top: 0.5rem;
}

.slate-row__plus {
  align-self: center;
  grid-column: 3;
  grid-row: 1;
  height: 1.3rem;
  width: 1.3rem;
}

.is-active .slate-row__plus {
  transform: translateX(-0.8rem) rotate(45deg);
}

.slate-row__plus::before,
.slate-row__plus::after {
  background: currentColor;
  content: '';
  inset: calc(50% - 0.075rem) 0 auto;
  height: 0.15rem;
  position: absolute;
}

.slate-row__plus::after {
  transform: rotate(90deg);
}

.slate-row__body {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.6s var(--ease-expo-out);
}

.is-active .slate-row__body {
  grid-template-rows: 1fr;
}

.slate-row__clip {
  min-height: 0;
  overflow: hidden;
}

.slate-row__inner {
  padding: 0.8rem 0 2.4rem;
}

.slate-row__summary {
  line-height: 1.4;
  max-width: 44rem;
}

.slate-row__specs {
  color: color-mix(in srgb, var(--c-ink) 60%, transparent);
  margin-top: 1rem;
}

@media (hover: hover) {
  .slate-row__head:hover::before {
    transform: none;
  }

  .slate-row__head:hover .slate-row__num,
  .slate-row__head:hover .slate-row__title {
    transform: translateX(0.8rem);
  }

  .slate-row__head:hover .slate-row__plus {
    transform: translateX(-0.8rem);
  }

  .is-active .slate-row__head:hover .slate-row__plus {
    transform: translateX(-0.8rem) rotate(45deg);
  }
}

@media (min-width: 768px) {
  .slate-row__head {
    grid-template-columns: 3.2rem minmax(0, 1fr) auto 1.4rem;
  }

  .slate-row__tag {
    grid-column: 3;
    grid-row: 1;
    margin-top: 0;
  }

  .is-active .slate-row__tag {
    transform: translateX(-0.8rem);
  }

  .slate-row__plus {
    grid-column: 4;
  }
}

@media (min-width: 1024px) {
  .slate-row__title {
    font-size: clamp(2.2rem, 1.9vw, 3.6rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .slate-row__body,
  .slate-row__head::before,
  .slate-row__head > * {
    transition: none;
  }
}

.home-about__quote-wrapper {
  display: flex;
  flex-direction: column;
  padding-top: 5.2rem;
  row-gap: 0.3rem;
}

@media (min-width: 1024px) {
  .home-about__quote-wrapper {
    max-width: 37.26852vw;
    padding-top: 3.4vw;
    row-gap: 0.34722vw;
  }
}

.home-about__quote {
  max-width: 100%;
  overflow-wrap: break-word;
}

.home-about__author {
  padding-left: 1.5rem;
}

@media (min-width: 1024px) {
  .home-about__author {
    padding-left: 0.86806vw;
  }
}

/* Phones: the shared type sizes are too large for this much text. */
@media (max-width: 767px) {
  .home-about__copy {
    font-size: 1.8rem;
    line-height: 1.3;
    padding-bottom: 4.8rem;
  }

  .slate-row__title {
    font-size: 1.9rem;
    letter-spacing: -0.025em;
  }

  .slate-row__summary {
    font-size: 1.5rem;
  }

  .home-about__quote {
    font-size: 2.4rem;
    line-height: 1;
  }
}

/* Bold headings, softer text under them. */
.home-about__head {
  font-size: 2.2rem;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
  text-transform: none;
}

.home-about__content > .home-about__head {
  padding-bottom: 1.2rem;
}

.director-slate__meta {
  align-items: baseline;
}

.home-about__copy,
.slate-row__summary {
  color: color-mix(in srgb, var(--c-ink) 72%, transparent);
  font-weight: 400;
}

.slate-row__title,
.home-about__quote {
  font-weight: 600;
}

@media (max-width: 767px) {
  .home-about__copy {
    font-size: 1.7rem;
    line-height: 1.45;
  }
}

@media (min-width: 1024px) {
  .home-about__head {
    font-size: 1.85185vw;
  }

  .home-about__copy {
    font-size: 1.25vw;
    line-height: 1.45;
  }

  .slate-row__title {
    font-size: 1.5vw;
  }
}
</style>
