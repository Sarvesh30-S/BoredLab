<script setup lang="ts">
const sectionRef = ref<HTMLElement | null>(null)
const sheetRef = ref<HTMLElement | null>(null)

// Same entrance as the featured-work cards (e.g. Eclipse Solaire): a paper
// sheet rotated 15deg slides in from the bottom-right over the pinned hero
// video and settles flat as it reaches the top.
useScrollTrigger(
  ({ gsap }) => {
    if (!sectionRef.value || !sheetRef.value) return
    gsap.fromTo(
      sheetRef.value,
      { yPercent: 110, xPercent: 15, rotate: 15, transformOrigin: 'top left' },
      {
        yPercent: 0,
        xPercent: 0,
        rotate: 0,
        force3D: true,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.value,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
        },
      },
    )
  },
  { scope: sectionRef },
)
</script>

<template>
  <section ref="sectionRef" class="home-intro">
    <div ref="sheetRef" class="home-intro__sheet">
      <div class="home-intro__wrapper gutters">
        <div class="intro">
          <h1 class="intro__title h1 letter-H">Highlights</h1>
          <p class="section-title p7 ttu fw440">/ ABOUT THE BORED LAB</p>
        </div>
        <div class="home-intro__links">
          <ArrowLink to="/work" label="AI Studio" full-length class="intro-link" />
          <ArrowLink to="https://www.theboredmonkey.com/studio" label="TBM Studio" full-length class="intro-link" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Pulled up one screen so it slides in over the pinned hero video. */
.home-intro {
  margin-top: -100vh;
  position: relative;
  z-index: 2;
}

.home-intro__sheet {
  position: relative;
}

.home-intro__sheet::after {
  background-color: var(--c-paper);
  content: '';
  height: 100lvh;
  left: 0;
  position: absolute;
  top: 100%;
  width: 100%;
}

.home-intro__wrapper {
  background-color: var(--c-paper);
  padding-bottom: 0;
  position: relative;
}

.intro {
  display: flex;
  flex-direction: column;
  padding-top: 0.8rem;
}

@media (min-width: 1024px) {
  .intro {
    padding-top: 0.46296vw;
  }
}

.intro .section-title {
  order: -1;
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .intro .section-title {
    padding-bottom: 0.92593vw;
  }
}

.intro__title {
  max-width: 36rem;
}

@media (min-width: 768px) {
  .intro__title {
    max-width: 80%;
  }
}

@media (min-width: 1024px) {
  .intro__title {
    max-width: 96.93287vw;
  }
}

.home-intro__links {
  align-items: stretch;
  display: flex;
  flex-direction: column;
  padding-bottom: 0.6rem; /* room for the last underline */
  padding-top: 7rem;
  row-gap: 2.6rem;
}

@media (min-width: 1024px) {
  .home-intro__links {
    align-items: flex-start;
    column-gap: 2.08333vw;
    flex-direction: row;
    padding-bottom: 0.5787vw;
    padding-top: 3.47222vw;
  }
}

/* Rolling label and sliding arrow. Hover for a mouse at any
   width, press for touch. */
.intro-link {
  --arrow-x: -0.8rem;
}

.intro-link :deep(.arrow-link__dot) {
  display: none;
}

@media (min-width: 1024px) {
  .intro-link {
    --arrow-x: 0.4rem;
  }
}

.intro-link:active :deep(.arrow-link__label),
.intro-link:focus-visible :deep(.arrow-link__label) {
  transform: translateX(0.8rem);
}

.intro-link:active :deep(.arrow-link__text),
.intro-link:focus-visible :deep(.arrow-link__text) {
  transform: translateY(-108%);
}

.intro-link:active :deep(.arrow-link__roll::after),
.intro-link:focus-visible :deep(.arrow-link__roll::after) {
  transform: translateY(0);
}

.intro-link:active :deep(.arrow-link__svg--main),
.intro-link:focus-visible :deep(.arrow-link__svg--main) {
  transform: translateX(var(--arrow-x));
}

@media (hover: hover) {
  .intro-link:hover :deep(.arrow-link__label) {
    transform: translateX(0.8rem);
  }

  .intro-link:hover :deep(.arrow-link__text) {
    transform: translateY(-108%);
  }

  .intro-link:hover :deep(.arrow-link__roll::after) {
    transform: translateY(0);
  }

  .intro-link:hover :deep(.arrow-link__svg--main) {
    transform: translateX(var(--arrow-x));
  }
}

@media (prefers-reduced-motion: reduce) {
  .intro-link :deep(.arrow-link__text),
  .intro-link :deep(.arrow-link__roll::after) {
    transition: none;
  }
}
</style>
