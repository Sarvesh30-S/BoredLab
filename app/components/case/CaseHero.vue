<script setup lang="ts">
import type { ProjectCaseStudy } from '~/data/projects'

defineProps<{
  project: ProjectCaseStudy
}>()

const heroRef = ref<HTMLElement | null>(null)
const figWrapperRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const acetateRef = ref<HTMLElement | null>(null)
const isVideoPlaying = ref(true)

const { setTheme } = useHeaderTheme()
const { reducedMotion } = useReducedMotion()

onMounted(() => {
  setTheme('light')
})

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    if (!heroRef.value || !figWrapperRef.value || !contentRef.value || !acetateRef.value) return

    // Subtle entrance settle matching reference case-study load
    if (!reducedMotion.value) {
      gsap.from([contentRef.value, acetateRef.value], {
        xPercent: -1.6,
        yPercent: 19.5,
        rotate: 1,
        duration: 0.9,
        ease: 'expoOut',
        clearProps: 'transform',
      })
    }

    // CaseHero scroll scrub (0 -> 100vh), measured on the reference:
    // figWrapper: yPercent 0 -> -10%
    // acetate + content: transformOrigin 100% 0%, 0 -> translate(15%, -30%) rotate(8deg)
    gsap
      .timeline({
        scrollTrigger: {
          trigger: heroRef.value,
          start: 'top top+=1',
          end: 'bottom top',
          scrub: true,
        },
      })
      .to(
        figWrapperRef.value,
        {
          yPercent: -10,
          ease: 'none',
        },
        0,
      )
      // fromTo (not to): the entrance tween above is still offsetting these
      // elements when this timeline is built, and a plain .to() would record
      // that offset as its start value.
      .fromTo(
        [contentRef.value, acetateRef.value],
        { xPercent: 0, yPercent: 0, rotate: 0 },
        {
          xPercent: 15,
          yPercent: -30,
          rotate: 8,
          transformOrigin: '100% 0%',
          ease: 'none',
          immediateRender: false,
        },
        0,
      )

    ScrollTrigger.create({
      trigger: heroRef.value,
      start: 'top top',
      end: 'bottom top+=32',
      onEnter: () => setTheme('light'),
      onEnterBack: () => {
        setTheme('light')
        isVideoPlaying.value = true
      },
      onLeave: () => {
        setTheme('dark')
        isVideoPlaying.value = false
      },
    })
  },
  { scope: heroRef },
)
</script>

<template>
  <section
    ref="heroRef"
    class="case-hero"
  >
    <div class="case-hero__scroller">
      <div class="case-hero__sticky">
        <div ref="figWrapperRef" class="case-hero__fig-wrapper">
          <figure class="case-hero__fig bg-loading">
            <MediaSlot
              :slot-id="project.videoSlotId"
              :autoplay="isVideoPlaying"
              :autoplay-in-view="false"
              :loop="true"
              :muted="true"
              overscan
            />
          </figure>
        </div>

        <!-- Clean transparent gradient overlay (no yellow acetate layer) -->
        <div ref="acetateRef" class="case-hero__acetate" aria-hidden="true" />

        <!-- Content overlay inside the lower-right acetate sheet -->
        <div ref="contentRef" class="case-hero__content">
          <div class="case-hero__bottom">
            <h1 class="h1 case-hero__title"><MorphIn :key="project.slug" :text="project.title" /></h1>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.case-hero {
  height: 100svh;
  position: relative;
}

.case-hero__scroller {
  bottom: -100svh;
  left: 0;
  position: absolute;
  right: 0;
  top: 0;
}

.case-hero__sticky {
  height: 100svh;
  overflow: clip;
  position: sticky;
  top: 0;
}

.case-hero__fig-wrapper {
  inset: 0;
  position: absolute;
}

.case-hero__fig {
  inset: -0.1rem;
  position: absolute;
}

/* Acetate sheet and its content share one box, anchored to the bottom. */
.case-hero__acetate,
.case-hero__content {
  bottom: 0;
  height: 74.76%;
  left: 0.8rem;
  position: absolute;
  right: auto;
  top: auto;
  width: calc(100% - 0.8rem);
}

@media (min-width: 1024px) {
  .case-hero__acetate,
  .case-hero__content {
    height: 77.4%;
    left: 0;
    right: 0;
    width: 100%;
  }
}

.case-hero__acetate::after {
  display: none;
}

.case-hero__content {
  color: var(--c-paper);
  display: flex;
  flex-direction: column;
  padding: 0.8rem;
  z-index: 2;
}

@media (min-width: 1024px) {
  .case-hero__content {
    padding: 0.46296vw;
  }
}

.case-hero__slate {
  display: grid;
  grid-template-columns: repeat(3, auto);
  justify-content: space-between;
  width: 100%;
}

@media (min-width: 1024px) {
  .case-hero__slate {
    grid-template-columns: repeat(5, auto);
  }
}

.case-hero__title {
  bottom: 2.4rem;
  color: var(--c-paper);
  font-size: clamp(3.4rem, 5.2vw, 7.4rem);
  left: 1.8rem;
  line-height: 0.96;
  margin: 0;
  max-width: min(36rem, calc(100% - 3.6rem));
  position: absolute;
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.28);
  z-index: 3;
}

@media (min-width: 1024px) {
  .case-hero__title {
    bottom: 2.4vw;
    left: 2.4vw;
    max-width: 48vw;
  }
}

.case-hero__down {
  bottom: 1.3rem;
  color: var(--c-paper);
  display: flex;
  height: 9.1rem;
  left: 0.8rem;
  position: absolute;
  width: 7.9rem;
  z-index: 3;
}

.case-hero__down svg {
  height: 100%;
  width: 100%;
}

@media (min-width: 1024px) {
  .case-hero__down {
    bottom: 0.5787vw;
    height: 9.43287vw;
    left: 0.46296vw;
    width: 8.21759vw;
  }
}
</style>
