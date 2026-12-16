<script setup lang="ts">
useHead({ title: 'About | The Bored Lab' })

const { setTheme } = useHeaderTheme()
onMounted(() => setTheme('dark'))

const sectionRef = ref<HTMLElement | null>(null)
const heroFgRef = ref<HTMLElement | null>(null)
const introRef = ref<HTMLElement | null>(null)
const introSheetRef = ref<HTMLElement | null>(null)

const heroWords = ['Great', 'films', 'don’t', 'always', 'need', 'a', 'shoot.']

const process = [
  {
    title: 'A clear brief',
    copy: 'Every project begins with the story, the audience and the communication objective. Nothing is generated until the brief and the production scope are agreed.',
  },
  {
    title: 'Creative before prompting',
    copy: 'Concept scripting, visual world design and storyboards come first. Our films are designed before they are generated, scene by scene.',
  },
  {
    title: 'Crafted to finish',
    copy: 'Scene generation is only one step. Direction, post-production and finishing turn generated shots into a film with intent.',
  },
]

const services = [
  { id: '01', title: 'AI Ad Films', file: 'TBL/AI_AD_FILMS.MP4' },
  { id: '02', title: 'Product & CGI-Style Films', file: 'TBL/PRODUCT_FILMS.MP4' },
  { id: '03', title: 'Brand Films', file: 'TBL/BRAND_FILMS.MP4' },
  { id: '04', title: 'Vertical Concepts', file: 'TBL/VERTICAL_9X16.MP4' },
]

useScrollTrigger(
  ({ gsap }) => {
    // Hero sheet tilts up and away as the intro scrolls over it.
    if (heroFgRef.value) {
      gsap.fromTo(
        heroFgRef.value,
        { rotate: -4, yPercent: 0 },
        {
          rotate: -10,
          yPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.value,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }

    // Intro paper sheet rotates in and settles at a slight angle.
    if (introRef.value && introSheetRef.value) {
      // On phones a 2.2deg tilt swings the lower copy into the left screen
      // edge, so the sheet settles flatter there.
      const isPhone = window.matchMedia('(max-width: 1023px)').matches
      gsap.fromTo(
        introSheetRef.value,
        { rotate: isPhone ? 5 : 8, xPercent: 6 },
        {
          rotate: isPhone ? 0.8 : 2.2,
          xPercent: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: introRef.value,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
          },
        },
      )
    }
  },
  { scope: sectionRef },
)
</script>

<template>
  <main ref="sectionRef" class="route-about">
    <!-- Hero -->
    <section class="about-hero gutters">
      <h1 class="about-hero__title h1">
        <span v-for="word in heroWords" :key="word" class="about-hero__word">{{ word }}&nbsp;</span>
      </h1>

      <div ref="heroFgRef" class="about-hero__fg">
        <figure class="about-hero__fg-fig bg-loading">
          <MediaSlot slot-id="VID-HOME-HERO" :autoplay-in-view="true" />
        </figure>
        <span class="acetate" aria-hidden="true" />
        <div class="about-hero__fg-header p6 ttu">
          <p>The Lab</p>
          <p>AI Film Studio</p>
          <p>Boredlabs © MMXXVI</p>
        </div>
      </div>
    </section>

    <!-- Intro: rotated paper sheet -->
    <section ref="introRef" class="about-intro">
      <div ref="introSheetRef" class="about-intro__sheet gutters">
        <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;Behind the lab</p>
        <p class="about-intro__copy h3 fw470">
          We’re not here to generate more content. We’re here to make better films. Boredlabs
          combines filmmaking discipline with AI production flexibility.
        </p>
        <p class="about-intro__copy-alt p5">
          A clear scope. A defined process. No guesswork. Every Boredlabs project starts with an
          agreed brief and production scope, so the creative energy goes into the film, not into
          figuring out what the film is.
        </p>
      </div>
    </section>

    <!-- Process -->
    <section class="about-process">
      <div class="gutters">
        <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;How we work</p>
        <h2 class="h1 slash-light">Our <em>/</em><br>Process</h2>
      </div>

      <div class="about-process__grid grid">
        <div v-for="(step, idx) in process" :key="step.title" class="about-process__item">
          <span class="about-process__id h1">{{ idx + 1 }}</span>
          <p class="section-title p7 ttu fw440">[ {{ String(idx + 1).padStart(2, '0') }} ]</p>
          <h3 class="about-process__title h5 ttu">{{ step.title }}</h3>
          <p class="about-process__copy p6">{{ step.copy }}</p>
        </div>
      </div>
    </section>

    <!-- Reel -->
    <section class="about-reel">
      <div class="gutters">
        <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;The work speaks</p>
        <p class="about-reel__copy h3 fw470">
          Product films, brand films and vertical concepts, directed with intent and finished
          with craft.
        </p>
      </div>
      <ReelPlayer />
    </section>

    <!-- Services -->
    <section class="about-services">
      <div class="gutters">
        <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;What we make</p>
        <h2 class="h1 letter-S">Services</h2>
      </div>

      <ul class="about-services__list gutters">
        <li v-for="service in services" :key="service.id" class="about-services__item">
          <NuxtLink to="/work" class="about-services__link">
            <span class="about-services__id p7 fw440">{{ service.id }}</span>
            <span class="about-services__title h4 ttu">{{ service.title }}</span>
            <span class="about-services__file p7 ttu fw440">{{ service.file }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <SiteFooter />
  </main>
</template>

<style scoped>
.route-about {
  background-color: transparent;
  overflow-x: clip;
  position: relative;
  z-index: 1;
}

.section-title {
  display: flex;
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .section-title {
    padding-bottom: 0.92593vw;
  }
}

/* Hero (reference: giant statement on canvas grey + rotated red-tinted media sheet) */
.about-hero {
  background-color: var(--c-canvas);
  min-height: 100svh;
  overflow: clip;
  padding-bottom: 16rem;
  padding-top: 4.4rem;
  position: relative;
}

@media (min-width: 1024px) {
  .about-hero {
    padding-bottom: 12vw;
    padding-top: 1.875vw;
  }
}

.about-hero__title {
  display: flex;
  flex-wrap: wrap;
  max-width: 100%;
  position: relative;
  z-index: 2;
}

@media (min-width: 1024px) {
  .about-hero__title {
    max-width: 80%;
  }
}

.about-hero__word {
  display: inline-block;
}

.about-hero__fg {
  aspect-ratio: 1373 / 824;
  margin-left: 6vw;
  margin-top: 6rem;
  position: relative;
  transform: rotate(-4deg);
  transform-origin: 0 0;
  width: 100%;
}

@media (min-width: 1024px) {
  .about-hero__fg {
    margin-left: 6vw;
    margin-top: 6vw;
    width: 95.35vw;
  }
}

.about-hero__fg-fig {
  height: 100%;
  position: relative;
}

.about-hero__fg-header {
  color: var(--c-paper);
  display: flex;
  justify-content: space-between;
  left: 0;
  padding: 0.8rem;
  position: absolute;
  right: 0;
  top: 0;
  z-index: 1;
}

/* The card bleeds 6vw past the right edge on phones; keep its last label
   ("Boredlabs © MMXXVI") on screen. */
@media (max-width: 1023px) {
  .about-hero__fg-header {
    padding-right: calc(6vw + 0.8rem);
  }
}

@media (min-width: 1024px) {
  .about-hero__fg-header {
    padding: 0.46296vw;
    right: 2.8vw;
  }
}

/* Intro */
.about-intro {
  margin-top: -12rem;
  padding-bottom: 16rem;
  position: relative;
  z-index: 3;
}

@media (min-width: 1024px) {
  .about-intro {
    margin-top: -14vw;
    padding-bottom: 18.51852vw;
  }
}

.about-intro__sheet {
  background-color: var(--c-paper);
  margin-left: 4vw;
  padding-bottom: 8rem;
  padding-top: 0.8rem;
  transform: rotate(0.8deg);
  transform-origin: 0 0;
  width: 110%;
}

@media (min-width: 1024px) {
  .about-intro__sheet {
    transform: rotate(2.2deg);
  }
}

@media (min-width: 1024px) {
  .about-intro__sheet {
    margin-left: 7vw;
    padding-bottom: 8vw;
    padding-top: 0.46296vw;
    width: 107vw;
  }
}

.about-intro__copy {
  max-width: 82%;
}

.about-intro__copy-alt {
  margin-left: 0;
  margin-top: 6rem;
  max-width: 60%;
  transform: rotate(-1.5deg);
}

@media (min-width: 1024px) {
  .about-intro__copy-alt {
    margin-left: 2.9vw;
    margin-top: 9vw;
    max-width: 38vw;
  }
}

/* Process */
.about-process {
  padding-bottom: 16rem;
}

@media (min-width: 1024px) {
  .about-process {
    padding-bottom: 18.51852vw;
  }
}

.about-process__grid {
  padding-top: 8rem;
  row-gap: 6.4rem;
}

@media (min-width: 1024px) {
  .about-process__grid {
    padding-top: 18.51852vw;
  }
}

.about-process__item {
  grid-column: 1 / -1;
  position: relative;
}

@media (min-width: 1024px) {
  .about-process__item {
    grid-column: span 3;
  }
}

.about-process__id {
  color: var(--c-signal);
  display: block;
  padding-bottom: 2.4rem;
}

@media (min-width: 1024px) {
  .about-process__id {
    padding-bottom: 1.85185vw;
  }
}

.about-process__title {
  padding-bottom: 1.2rem;
}

@media (min-width: 1024px) {
  .about-process__title {
    padding-bottom: 0.69444vw;
  }
}

.about-process__copy {
  max-width: 33rem;
}

@media (min-width: 1024px) {
  .about-process__copy {
    max-width: 22.85vw;
  }
}

/* Reel */
.about-reel__copy {
  max-width: 100%;
  padding-bottom: 6rem;
}

@media (min-width: 1024px) {
  .about-reel__copy {
    max-width: 82%;
    padding-bottom: 3.7037vw;
  }
}

/* Services */
.about-services {
  padding-bottom: 16rem;
  padding-top: 16rem;
}

@media (min-width: 1024px) {
  .about-services {
    padding-bottom: 18.51852vw;
    padding-top: 18.51852vw;
  }
}

.about-services__list {
  padding-top: 8rem;
}

@media (min-width: 1024px) {
  .about-services__list {
    padding-top: 12.26852vw;
  }
}

.about-services__item {
  border-top: 0.1rem solid currentColor;
}

.about-services__item:last-child {
  border-bottom: 0.1rem solid currentColor;
}

.about-services__link {
  align-items: baseline;
  column-gap: 1.6rem;
  display: grid;
  grid-template-columns: 3rem 1fr;
  padding: 1.2rem 0.4rem;
  position: relative;
}

@media (min-width: 1024px) {
  .about-services__link {
    column-gap: 0.92593vw;
    grid-template-columns: 4vw 1fr auto;
    padding: 0.92593vw 0.46296vw;
  }
}

.about-services__file {
  display: none;
}

@media (min-width: 1024px) {
  .about-services__file {
    display: block;
  }
}

@media (hover: hover) {
  .about-services__link:hover {
    background-color: var(--c-signal);
    color: var(--c-paper);
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .about-services__link {
    transition: background-color 0.3s var(--ease-expo-out), color 0.3s var(--ease-expo-out);
  }
}
</style>
