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
    title: 'THE FILM',
    summary: 'Locked narrative architecture, pacing, and world-building before a single frame renders.',
    specs: ['Duration & Shots', 'Locations & Characters'],
  },
  {
    num: '02',
    title: 'THE CREATIVE PROCESS',
    summary: 'Scene-by-scene storyboards, look-dev tests, and visual direction approved upfront.',
    specs: ['Concept & Script', 'Storyboard & Previews'],
  },
  {
    num: '03',
    title: 'THE DELIVERABLES',
    summary: 'Multi-ratio masters finished in cinema-grade post with zero shoot bottlenecks.',
    specs: ['Approval Milestones', 'Final Formats & Ratios'],
  },
  {
    num: '04',
    title: 'THE COMMERCIALS',
    summary: 'Localized audio, voiceover, and cutdowns delivered on a predictable studio timeline.',
    specs: ['Audio & Languages', 'Delivery Schedule'],
  },
]

const activeStageIdx = ref<number | null>(null)
const activeStage = computed(() =>
  activeStageIdx.value !== null ? studioStages[activeStageIdx.value] ?? null : null,
)

useScrollTrigger(
  ({ gsap }) => {
    if (!figsWrapperRef.value || figRefs.value.length < 2) return
    const firstFig = figRefs.value[0]
    const lastFig = figRefs.value[figRefs.value.length - 1]
    if (!firstFig || !lastFig) return

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: figsWrapperRef.value,
        start: 'top 102%',
        end: 'top 15%',
        scrub: true,
      },
    })

    tl.fromTo(
      firstFig,
      { xPercent: -45, yPercent: 20, rotate: 4.89 },
      { xPercent: 0, yPercent: 0, rotate: 0, ease: 'power1.inOut' },
      0,
    ).fromTo(
      lastFig,
      { xPercent: 25, yPercent: 0, rotate: 8 },
      { xPercent: 45, yPercent: -10, rotate: 4.89, ease: 'power1.inOut' },
      0,
    )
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
        <p class="section-title p7 ttu fw440">/ AI PRODUCTION ENVIRONMENT</p>
        <div class="p2 home-about__copy">
          <p>
            Every film is directed inside our AI studio environment, storyboarded scene by scene,
            synthesized through custom generative pipelines, and finished with cinema-grade
            post-production. No guesswork, no physical shoot bottlenecks.
          </p>
          <a
            href="https://www.theboredmonkey.com/studio"
            target="_blank"
            rel="noopener noreferrer"
            class="studio-portal"
          >
            <span class="studio-portal__label p7 ttu fw440" data-label="TheBoredMonkey Studio">
              <span class="studio-portal__text">TheBoredMonkey Studio</span>
            </span>
            <svg class="studio-portal__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
        </div>

        <div
          class="director-slate"
          @mouseleave="activeStageIdx = null"
        >
          <div class="director-slate__meta p7 ttu fw440">
            <span>/ PRODUCTION SCOPE</span>
            <span>{{ activeStage ? `${activeStage.num} / 0${studioStages.length}` : `0${studioStages.length}` }}</span>
          </div>

          <div class="director-slate__rows" role="tablist" aria-label="Production scope stages">
            <button
              v-for="(stage, idx) in studioStages"
              :key="stage.num"
              type="button"
              role="tab"
              :aria-selected="activeStageIdx === idx"
              class="slate-row"
              :class="{ 'is-active': activeStageIdx === idx }"
              @click="activeStageIdx = activeStageIdx === idx ? null : idx"
              @mouseenter="activeStageIdx = idx"
            >
              <span class="slate-row__ghost" aria-hidden="true">{{ stage.num }}</span>
              <div class="slate-row__head">
                <span class="slate-row__num p7 fw440">{{ stage.num }}</span>
                <span class="slate-row__title p4 ttu fw500">{{ stage.title }}</span>
                <span class="slate-row__tag p7 ttu fw440">
                  {{ stage.specs[0] }}
                </span>
              </div>

              <div class="slate-row__body">
                <div class="slate-row__body-inner">
                  <p class="slate-row__summary p6">{{ stage.summary }}</p>
                  <div class="slate-row__specs p7 ttu fw440">
                    <span>{{ stage.specs.join('  /  ') }}</span>
                  </div>
                </div>
              </div>
            </button>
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
    overflow: inherit;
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
  .home-about__fig :deep(.media-slot) {
    transform: translate(-30%);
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

.studio-portal {
  align-items: center;
  background: transparent;
  border: 1px solid #0b0b0b;
  border-radius: 9999px;
  color: var(--c-ink);
  display: inline-flex;
  isolation: isolate;
  justify-content: space-between;
  gap: 2.4rem;
  margin-top: 2.2rem;
  overflow: hidden;
  padding: 1.1rem 1.8rem;
  position: relative;
  text-decoration: none;
  transition: color 0.4s var(--ease-expo-out);
}

.studio-portal::before {
  background-color: var(--c-ink);
  content: '';
  inset: 0;
  position: absolute;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.45s var(--ease-expo-out);
  z-index: -1;
}

.studio-portal:hover,
.studio-portal:focus-visible {
  color: var(--c-signal);
}

.studio-portal:hover::before,
.studio-portal:focus-visible::before {
  transform: scaleX(1);
}

.studio-portal__label {
  display: inline-block;
  letter-spacing: 0.08em;
  overflow: hidden;
  position: relative;
}

.studio-portal__text {
  display: inline-block;
  transition: transform 0.45s var(--ease-expo-out);
}

.studio-portal__label::after {
  content: attr(data-label);
  left: 0;
  position: absolute;
  top: 0;
  transform: translateY(110%);
  transition: transform 0.45s var(--ease-expo-out);
  white-space: nowrap;
}

.studio-portal:hover .studio-portal__text,
.studio-portal:focus-visible .studio-portal__text {
  transform: translateY(-110%);
}

.studio-portal:hover .studio-portal__label::after,
.studio-portal:focus-visible .studio-portal__label::after {
  transform: translateY(0);
}

.studio-portal__arrow {
  flex-shrink: 0;
  height: 1.4rem;
  transition: transform 0.35s var(--ease-expo-out);
  width: 1.4rem;
}

.studio-portal:hover .studio-portal__arrow,
.studio-portal:focus-visible .studio-portal__arrow {
  transform: translate(2px, -2px);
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

.director-slate__rows {
  display: flex;
  flex-direction: column;
}

.slate-row {
  background: transparent;
  border: 0;
  border-bottom: 1px solid color-mix(in srgb, var(--c-ink) 14%, transparent);
  color: inherit;
  cursor: pointer;
  overflow: hidden;
  padding: 1.35rem 0;
  position: relative;
  text-align: left;
  transition: background-color 0.35s ease, padding 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  width: 100%;
}

.slate-row:last-child {
  border-bottom: 0;
}

.slate-row.is-active {
  background: transparent;
  padding: 1.6rem 0;
}

.slate-row__ghost {
  color: color-mix(in srgb, var(--c-ink) 5%, transparent);
  font-size: 7.4rem;
  font-weight: 700;
  letter-spacing: -0.05em;
  line-height: 0.85;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  right: 1rem;
  top: 0.8rem;
  transform: translateX(1.6rem);
  transition: opacity 0.35s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.slate-row.is-active .slate-row__ghost {
  opacity: 1;
  transform: translateX(0);
}

.slate-row__head {
  align-items: baseline;
  display: grid;
  gap: 1.2rem;
  grid-template-columns: 3.2rem minmax(0, 1fr) auto;
  position: relative;
  z-index: 1;
}

.slate-row__num {
  opacity: 0.45;
  transition: opacity 0.25s ease, color 0.25s ease;
}

.slate-row.is-active .slate-row__num {
  opacity: 1;
}

.slate-row__title {
  letter-spacing: -0.02em;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.slate-row.is-active .slate-row__title {
  transform: translateX(0.4rem);
}

.slate-row__tag {
  color: color-mix(in srgb, var(--c-ink) 45%, transparent);
  transition: opacity 0.25s ease;
}

.slate-row.is-active .slate-row__tag {
  opacity: 0;
}

.slate-row__body {
  display: grid;
  grid-template-rows: 0fr;
  position: relative;
  transition: grid-template-rows 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 1;
}

.slate-row.is-active .slate-row__body {
  grid-template-rows: 1fr;
}

.slate-row__body-inner {
  overflow: hidden;
  padding-left: 4.4rem;
}

.slate-row__summary {
  line-height: 1.45;
  margin: 0.9rem 0 1.1rem;
  max-width: 44rem;
  opacity: 0.86;
}

.slate-row__specs {
  align-items: center;
  color: color-mix(in srgb, var(--c-ink) 65%, transparent);
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  letter-spacing: 0.04em;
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
</style>
