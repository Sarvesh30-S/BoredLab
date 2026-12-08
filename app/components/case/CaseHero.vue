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
const isTeamOpen = ref(false)

const { setTheme } = useHeaderTheme()
const { reducedMotion } = useReducedMotion()

onMounted(() => {
  setTheme('light')
})

watch(isTeamOpen, (open) => {
  setTheme(open ? 'dark' : 'light')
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
      onEnter: () => setTheme(isTeamOpen.value ? 'dark' : 'light'),
      onEnterBack: () => {
        setTheme(isTeamOpen.value ? 'dark' : 'light')
        isVideoPlaying.value = true
      },
      onLeave: () => {
        setTheme('dark')
        isVideoPlaying.value = false
        isTeamOpen.value = false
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
    :class="{ 'case-hero--team-open': isTeamOpen }"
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

        <!-- Red acetate sheet: bottom-anchored, 77.4% tall, 87.847% wide (desktop) -->
        <div ref="acetateRef" class="case-hero__acetate acetate" aria-hidden="true" />

        <!-- Content overlay inside the lower-right acetate sheet -->
        <div ref="contentRef" class="case-hero__content">
          <div class="case-hero__top">
            <div class="case-hero__slate p7 ttu fw440 slash-light">
              <span>24FPS</span>
              <span>{{ project.category }}</span>
              <span>&bull; {{ project.duration }}</span>
              <span>{{ project.year }}</span>
              <span>BOREDLABS &copy; MMXXVI</span>
            </div>

            <h1 class="h1 case-hero__title">{{ project.title }}</h1>

            <button
              v-if="!project.hiddenModules?.includes('crew')"
              type="button"
              class="case-hero__crew-link"
              @click="isTeamOpen = true"
            >
              <ArrowLink label="The Crew" />
            </button>
          </div>

          <div class="case-hero__bottom">
            <a href="#case-intro" class="case-hero__down" aria-label="Scroll down to brief">
              <svg viewBox="0 0 19 22" fill="currentColor" aria-hidden="true">
                <path d="M2.12 10.392 9.384 17.624l7.232-7.264 1.76 1.696-8.992 8.992-8.992-8.96zM10.696.568v18.4H8.04V.568z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Floating Crew Modal Panel (.case-team-* transition from transitions.css) -->
    <Transition name="case-team">
      <div v-if="isTeamOpen" class="case-hero-team gutters">
        <div class="case-hero-team__header">
          <div>
            <p class="p7 ttu fw440">/ BEHIND THE CURTAIN</p>
            <h2 class="h1">The Crew</h2>
          </div>
          <button
            type="button"
            class="case-hero-team__close p7 ttu fw440"
            aria-label="Close crew panel"
            @click="isTeamOpen = false"
          >
            Close &times;
          </button>
        </div>

        <p class="p3 fw470 slash-light module-team">
          <span v-for="(credit, idx) in project.credits" :key="credit.role" class="module-team__item">
            <b class="module-team__role">&bull;&nbsp;{{ credit.role }}</b>
            <span class="module-team__name"> / {{ credit.name }}</span>
            <template v-if="idx < project.credits.length - 1">&nbsp;&nbsp;</template>
          </span>
        </p>
      </div>
    </Transition>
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
    left: auto;
    right: 0.46296vw;
    width: 87.847%;
  }
}

/* Clone strip below the sheet so no gap shows while it tilts up on scroll. */
.case-hero__acetate::after {
  background-color: inherit;
  content: '';
  height: 18rem;
  left: 0;
  position: absolute;
  right: 0;
  top: 100%;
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

.case-hero__top {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

@media (min-width: 1024px) {
  .case-hero__top {
    gap: 0.92593vw;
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
  color: var(--c-paper);
  max-width: 100%;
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

.case-hero__crew-link {
  color: var(--c-paper);
  display: inline-flex;
  margin-top: 0.8rem;
}

/* Floating Crew Panel */
.case-hero-team {
  background-color: var(--c-canvas);
  color: var(--c-ink);
  display: flex;
  flex-direction: column;
  inset: 0;
  justify-content: space-between;
  padding-bottom: 4rem;
  padding-top: 8rem;
  position: fixed;
  z-index: 300;
}

@media (min-width: 1024px) {
  .case-hero-team {
    padding-bottom: 4.62963vw;
    padding-top: 6.94444vw;
  }
}

.case-hero-team__header {
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
}

.case-hero-team__close {
  border-bottom: 1px solid currentColor;
  padding-bottom: 0.2rem;
}

.module-team {
  line-height: 1.35;
}

.module-team__role {
  color: var(--c-signal);
  font-weight: 470;
}
</style>
