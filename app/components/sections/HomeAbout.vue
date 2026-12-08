<script setup lang="ts">
const sectionRef = ref<HTMLElement | null>(null)
const figsWrapperRef = ref<HTMLElement | null>(null)
const figRefs = ref<HTMLElement[]>([])

const studioPhotos = [
  { slotId: 'IMG-HOME-STUDIO-01' },
  { slotId: 'IMG-HOME-STUDIO-02' },
]

const scopeLeft = [
  { label: '01 THE FILM', to: '/about' },
  { label: '02 THE CREATIVE PROCESS', to: '/about' },
  { label: '03 THE DELIVERABLES', to: '/about' },
  { label: '04 THE COMMERCIALS', to: '/about' },
]

const scopeRight = [
  'DURATION & SHOTS',
  'LOCATIONS & CHARACTERS',
  'CONCEPT & SCRIPT',
  'STORYBOARD & PREVIEWS',
  'APPROVAL MILESTONES',
  'FINAL FORMATS & RATIOS',
  'AUDIO & LANGUAGES',
  'DELIVERY SCHEDULE',
]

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
      <p class="section-title p7 ttu fw440">/ MAKE YOUR MARK</p>
      <h2 class="h1 letter-T">The Studio</h2>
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
        <p class="section-title p7 ttu fw440">/ WORKING MODEL</p>
        <div class="p2 home-about__copy">
          <p>
            A clear scope. A defined process. No guesswork. Every Boredlabs project starts with an
            agreed brief and production scope.
          </p>
        </div>

        <p class="section-title p7 ttu fw440">/ PRODUCTION SCOPE</p>
        <div class="home-about__awards p6 ttu">
          <ul>
            <li v-for="item in scopeLeft" :key="item.label">
              <NuxtLink :to="item.to">{{ item.label }}</NuxtLink>
            </li>
          </ul>
          <ul>
            <li v-for="item in scopeRight" :key="item">
              {{ item }}
            </li>
          </ul>
        </div>

        <div class="home-about__quote-wrapper">
          <p class="home-about__quote h5 ttu">
            “WE’RE NOT HERE TO GENERATE MORE CONTENT. WE’RE HERE TO MAKE BETTER FILMS.”
          </p>
          <p class="home-about__author p7 ttu fw440">– BOREDLABS | AI FILM STUDIO</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-about {
  background-color: var(--c-paper);
  overflow: hidden;
  position: relative;
}

@media (min-width: 1024px) {
  .home-about {
    overflow: inherit;
  }
}

.home-about__header {
  background-color: var(--c-paper);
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
  background-color: var(--c-paper);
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

@media (min-width: 768px) {
  .home-about__awards {
    column-gap: 0.8rem;
    display: flex;
  }
}

@media (min-width: 1024px) {
  .home-about__awards {
    column-gap: 0.46296vw;
  }
}

.home-about__awards ul {
  display: flex;
  flex: 0 0 50%;
  flex-direction: column;
  row-gap: 0.11574vw;
}

.home-about__awards a {
  position: relative;
}

.home-about__awards a::after {
  background-color: currentColor;
  bottom: 0.2rem;
  content: '';
  height: 0.1rem;
  left: 0;
  position: absolute;
  width: 100%;
}

@media (prefers-reduced-motion: no-preference) {
  .home-about__awards a::after {
    transition: transform 0.8s var(--ease-expo-out);
  }
}

@media (min-width: 1024px) {
  .home-about__awards a::after {
    bottom: 0;
  }
}

@media (hover: hover) {
  .home-about__awards a::after {
    transform: scaleX(1);
    transform-origin: left;
  }

  .home-about__awards a:hover::after {
    transform: scaleX(0);
    transform-origin: right;
  }
}

.home-about__quote-wrapper {
  display: flex;
  flex-direction: column;
  padding-top: 6.4rem;
  row-gap: 0.3rem;
}

@media (min-width: 1024px) {
  .home-about__quote-wrapper {
    padding-top: 3.7037vw;
    row-gap: 0.34722vw;
  }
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
