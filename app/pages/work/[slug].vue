<script setup lang="ts">
import { findProjectBySlug, getProjectBySlug, type CaseModule } from '~/data/projects'
import { getProjectProcess } from '~/data/process'

definePageMeta({
  validate: (route) => !!findProjectBySlug(String(route.params.slug ?? '')),
})

const route = useRoute()
const project = computed(() => getProjectBySlug(String(route.params.slug ?? '')))
const nextProject = computed(() => getProjectBySlug(project.value.nextSlug))
const process = computed(() => getProjectProcess(project.value.slug))
const shows = (m: CaseModule) => !project.value.hiddenModules?.includes(m)

useHead({
  title: () => `${project.value.title} | The Bored Lab`,
})
</script>

<template>
  <main class="route-case-study">
    <CaseHero :project="project" />

    <EclipseCaseStudy v-if="project.slug === 'eclipse-solaire'" :project="project" />

    <template v-else>
      <!-- Intro + Single-Column Credits Stack (matching reference .case-intro) -->
    <section id="case-intro" class="case-intro gutters">
      <div class="intro">
        <h3 class="intro__title h3">{{ project.intro }}</h3>
        <p class="section-title section-title--pt p7 ttu fw440">/ BEHIND THE LAB</p>
      </div>

      <ul class="case-intro__list">
        <li class="case-intro__list-item">
          <p class="p7 ttu fw440">ASSIGNMENT</p>
          <p class="p5">{{ project.assignment }}</p>
        </li>
        <li class="case-intro__list-item">
          <p class="p7 ttu fw440">WHAT WE CREATED</p>
          <p class="p5">{{ project.created }}</p>
        </li>
        <li class="case-intro__list-item">
          <p class="p7 ttu fw440">OUR APPROACH</p>
          <p class="p5">{{ project.approach }}</p>
        </li>
        <li class="case-intro__list-item">
          <p class="p7 ttu fw440">CLIENT</p>
          <p class="p5">{{ project.client }}</p>
        </li>
      </ul>
    </section>

    <!-- Full 16:9 Project Player -->
    <CasePlayer :project="project" />

    <!-- Overview -->
    <section class="case-intro__overview gutters">
      <p class="section-title p7 ttu fw440">/ OVERVIEW</p>
      <p class="p2 case-intro__overview-copy">{{ project.overview }}</p>
    </section>

    <!-- Every film delivered for this project (multi-film campaigns only) -->
    <ModuleFilms v-if="project.films.length > 1" :films="project.films" />

    <!-- Module Factory -->
    <div class="module-factory">
      <!-- 1. Side-by-Side 2-Up Square Figures -->
      <section v-if="shows('stillPair')" class="module-sbs gutters">
        <figure v-for="frame in project.frames.slice(0, 2)" :key="`sbs-${frame.slotId}`" class="module-sbs__fig">
          <MediaSlot :slot-id="frame.slotId" :is-fit="true" />
        </figure>
      </section>

      <!-- 2. Subtitle Copy -->
      <section class="module-subtitle-copy gutters">
        <p class="section-title p7 ttu fw440">/ VISUAL DIRECTION</p>
        <p class="p2 module-subtitle-copy__body">{{ project.approach }}</p>
      </section>

      <!-- 3. Interactive Carousel + Fanned Thumbnails -->
      <ModuleCarousel v-if="shows('carousel')" :frames="project.frames" />

      <!-- 4. Draggable Horizontal Slider -->
      <ModuleSlider v-if="shows('slider')" label="KEY FRAMES &amp; STUDIES" :frames="project.frames" />

      <!-- Pre-production process from the approval sheets (projects that have it) -->
      <CaseProcess v-if="process" :process="process" :code="project.code" />

      <!-- 5. The Crew (Inline Flow) -->
      <section v-if="shows('crew')" id="case-crew" class="module-crew gutters">
        <p class="section-title p7 ttu fw440">/ BEHIND THE LAB</p>
        <h2 class="h1 module-crew__title">The Crew</h2>
        <p class="p3 fw470 slash-light module-team">
          <span v-for="(credit, idx) in project.credits" :key="credit.role" class="module-team__item">
            <b class="module-team__role">&bull;&nbsp;{{ credit.role }}</b>
            <span class="module-team__name"> / {{ credit.name }}</span>
            <template v-if="idx < project.credits.length - 1">&nbsp;&nbsp;</template>
          </span>
        </p>
      </section>
      </div>
    </template>

    <!-- Next Project Tilted Acetate Card (true page end, matching reference) -->
    <CaseNext :next-project="nextProject" />
  </main>
</template>

<style scoped>
.route-case-study {
  background-color: var(--c-paper);
}

.section-title {
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .section-title {
    padding-bottom: 0.92593vw;
  }
}

.case-intro {
  background-color: var(--c-paper);
  padding-bottom: 6rem;
  padding-top: 1.6rem;
  position: relative;
  z-index: 3;
}

@media (min-width: 1024px) {
  .case-intro {
    padding-bottom: 6.94444vw;
    padding-top: 1.27315vw;
  }
}

.intro {
  display: flex;
  flex-direction: column;
  padding-bottom: 8rem;
}

@media (min-width: 1024px) {
  .intro {
    padding-bottom: 10vw;
  }
}

.intro .section-title {
  order: -1;
}

.intro__title {
  max-width: 82%;
}

.case-intro__list {
  display: flex;
  flex-direction: column;
  row-gap: 2.4rem;
}

@media (min-width: 1024px) {
  .case-intro__list {
    row-gap: 1.85185vw;
  }
}

.case-intro__list-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.case-intro__overview {
  background-color: var(--c-paper);
  padding-bottom: 8rem;
}

@media (min-width: 1024px) {
  .case-intro__overview {
    padding-bottom: 9.25926vw;
  }
}

.case-intro__overview-copy {
  max-width: 55rem;
}

@media (min-width: 1024px) {
  .case-intro__overview-copy {
    max-width: 48vw;
  }
}

.module-sbs {
  display: grid;
  gap: 0.8rem;
  grid-template-columns: 1fr;
  padding-bottom: 8rem;
}

@media (min-width: 768px) {
  .module-sbs {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .module-sbs {
    gap: 0.46296vw;
    padding-bottom: 9.25926vw;
  }
}

.module-sbs__fig {
  aspect-ratio: 1 / 1;
  width: 100%;
}

.module-subtitle-copy {
  padding-bottom: 8rem;
}

@media (min-width: 1024px) {
  .module-subtitle-copy {
    padding-bottom: 9.25926vw;
  }
}

.module-subtitle-copy__body {
  max-width: 50rem;
}

@media (min-width: 1024px) {
  .module-subtitle-copy__body {
    max-width: 42vw;
  }
}

.module-crew {
  padding-bottom: 16rem;
}

@media (min-width: 1024px) {
  .module-crew {
    padding-bottom: 18.51852vw;
  }
}

.module-crew__title {
  padding-bottom: 4rem;
}

@media (min-width: 1024px) {
  .module-crew__title {
    padding-bottom: 4.62963vw;
  }
}

.module-team {
  line-height: 1.35;
}

.module-team__role {
  color: var(--c-signal);
  font-weight: 470;
}
</style>
