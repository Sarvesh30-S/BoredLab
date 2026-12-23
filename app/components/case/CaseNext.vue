<script setup lang="ts">
import type { ProjectCaseStudy } from '~/data/projects'

defineProps<{
  nextProject: ProjectCaseStudy
}>()

const footerRef = ref<HTMLElement | null>(null)
const cardRef = ref<HTMLElement | null>(null)

useScrollTrigger(
  ({ gsap }) => {
    if (!footerRef.value || !cardRef.value) return
    // The next film is seen on its own first; the title sheet slides over it a
    // moment after the visitor reaches the bottom, and leaves when they go up.
    gsap
      .timeline({
        scrollTrigger: {
          trigger: footerRef.value,
          start: 'bottom bottom+=60',
          toggleActions: 'play none none reverse',
        },
      })
      .fromTo(
        cardRef.value,
        {
          xPercent: -6,
          yPercent: 104,
          rotate: -14,
          transformOrigin: '100% 0%',
        },
        {
          xPercent: -2,
          yPercent: -6,
          rotate: -8,
          duration: 1,
          ease: 'power3.out',
        },
        0.4,
      )
  },
  { scope: footerRef },
)
</script>

<template>
  <footer ref="footerRef" class="case-footer">
    <NuxtLink :to="`/work/${nextProject.slug}`" class="case-footer__link">
      <div class="case-footer__header gutters">
        <span class="h2">Next</span>
        <svg class="case-footer__down" viewBox="0 0 19 22" fill="currentColor" aria-hidden="true">
          <path d="M2.12 10.392 9.384 17.624l7.232-7.264 1.76 1.696-8.992 8.992-8.992-8.96zM10.696.568v18.4H8.04V.568z" />
        </svg>
      </div>

      <div class="case-footer__wrapper">
        <figure class="case-footer__fig">
          <MediaSlot
            :slot-id="nextProject.videoSlotId"
            :autoplay="false"
            :autoplay-in-view="true"
            :loop="true"
            :muted="true"
          />
        </figure>

        <div ref="cardRef" class="case-footer__content--main">
          <div class="case-footer__acetate acetate" aria-hidden="true" />
          <div class="case-footer__card-inner">
            <div class="case-footer__slate p7 ttu fw440">
              <span>24FPS</span>
              <span>{{ nextProject.category }}</span>
              <span>&bull; {{ nextProject.duration }}</span>
              <span>BOREDLABS &copy; MMXXVI</span>
            </div>
            <h2 class="h1 case-footer__title">{{ nextProject.title }}</h2>
          </div>
        </div>
      </div>
    </NuxtLink>
  </footer>
</template>

<style scoped>
.case-footer {
  background-color: var(--c-paper);
  overflow: hidden;
  padding-top: 2rem;
  position: relative;
}

@media (min-width: 1024px) {
  .case-footer {
    padding-top: 2.31481vw;
  }
}

.case-footer__link {
  display: block;
}

.case-footer__header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding-bottom: 1.6rem;
}

.case-footer__down {
  height: 3.6rem;
  width: 3.1rem;
}

@media (min-width: 1024px) {
  .case-footer__down {
    height: 4.16667vw;
    width: 3.6vw;
  }
}

.case-footer__wrapper {
  height: 42rem;
  overflow: hidden;
  position: relative;
}

@media (min-width: 1024px) {
  .case-footer__wrapper {
    height: 40vw;
  }
}

.case-footer__fig {
  height: 100%;
  isolation: isolate;
  position: relative;
  width: 100%;
  z-index: 1;
}

.case-footer__content--main {
  bottom: -6rem;
  color: var(--c-paper);
  left: 0;
  position: absolute;
  right: -4vw;
  top: 38%;
  z-index: 3;
}

.case-footer__acetate {
  background-color: var(--c-acetate);
  inset: 0;
  position: absolute;
  z-index: 1;
}

.case-footer__card-inner {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: 1rem 6vw 1rem 5vw;
  position: relative;
  z-index: 2;
}

.case-footer__slate {
  display: grid;
  grid-template-columns: repeat(4, auto);
  justify-content: space-between;
}

.case-footer__title {
  color: var(--c-paper);
}
</style>
