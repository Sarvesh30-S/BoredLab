<script setup lang="ts">
useHead({ title: 'Contact | The Bored Lab' })

const { setTheme } = useHeaderTheme()
const { scrollTo } = useLenis()
const { reducedMotion } = useReducedMotion()
const nuxtApp = useNuxtApp()

let autoScrollTimer = 0
let cancelledByUser = false
let unhookTransition: (() => void) | null = null
const cancelAutoScroll = () => {
  cancelledByUser = true
  window.clearTimeout(autoScrollTimer)
}

const scrollToFooter = () => {
  if (cancelledByUser || !import.meta.client) return
  const target = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  scrollTo(target, { duration: reducedMotion.value ? 0 : 1.4, force: true })
}

onMounted(() => {
  setTheme('dark')
  if (!import.meta.client) return
  window.addEventListener('wheel', cancelAutoScroll, { passive: true, once: true })
  window.addEventListener('touchstart', cancelAutoScroll, { passive: true, once: true })

  const scheduleFooterScroll = () => {
    window.clearTimeout(autoScrollTimer)
    autoScrollTimer = window.setTimeout(scrollToFooter, reducedMotion.value ? 0 : 420)
  }

  unhookTransition = nuxtApp.hook('page:transition:finish', scheduleFooterScroll)
  scheduleFooterScroll()
})

onBeforeUnmount(() => {
  window.clearTimeout(autoScrollTimer)
  unhookTransition?.()
  unhookTransition = null
  if (import.meta.client) {
    window.removeEventListener('wheel', cancelAutoScroll)
    window.removeEventListener('touchstart', cancelAutoScroll)
  }
})

const EMAIL = 'monu@theboredmonkey.com'
const PHONE_LABEL = '+91 9004254057'
const PHONE_HREF = 'tel:+919004254057'

interface DetailRow {
  subtitle: string
  lines: string[]
  href?: string
}

const details: { label: string; title: string; items: DetailRow[] }[] = [
  {
    label: 'Get in touch',
    title: 'Contact',
    items: [
      { subtitle: 'New projects', lines: [EMAIL], href: `mailto:${EMAIL}` },
      { subtitle: 'Phone', lines: [PHONE_LABEL], href: PHONE_HREF },
    ],
  },
  {
    label: 'The studio',
    title: 'Boredlabs',
    items: [
      { subtitle: 'What we are', lines: ['AI Film Studio'] },
      { subtitle: 'What we believe', lines: ['Great films don’t always need a shoot.'] },
    ],
  },
  {
    label: 'What we make',
    title: 'Formats',
    items: [
      { subtitle: 'Brand films', lines: ['16:9 brand commercials'] },
      { subtitle: 'Vertical concepts', lines: ['9:16 social-first creative'] },
    ],
  },
]

const faqs = [
  {
    q: 'Do you need a physical shoot?',
    a: 'No. We build films around the brief without physical location constraints, moving from studio product close-ups to night streets and rugged terrain without a camera crew.',
  },
  {
    q: 'What does your process look like?',
    a: 'Concept, visual direction, character and location design, storyboard, scene generation and post-production. Every film is designed before it is generated.',
  },
  {
    q: 'What does a project scope cover?',
    a: 'Duration and shots, locations and characters, concept and script, storyboard and previews, approval milestones, final formats and ratios, audio and languages, and the delivery schedule.',
  },
  {
    q: 'Which formats do you deliver?',
    a: 'Horizontal 16:9 brand films and vertical 9:16 creative concepts, built for digital and campaign rollout.',
  },
  {
    q: 'How do we start?',
    a: `Every Boredlabs project starts with an agreed brief and production scope. Email ${EMAIL} with your brief, audience and timeline.`,
  },
]

const openFaq = ref(0)
const toggleFaq = (idx: number) => {
  openFaq.value = openFaq.value === idx ? -1 : idx
}

const onScrollDown = () => {
  document.getElementById('contact-details')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <main class="route-contact">
    <!-- Hero -->
    <section class="contact-hero">
      <div class="contact-hero__sticky">
        <div class="contact-hero__wrapper">
          <div class="contact-hero__title-wrapper">
            <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;Contact us</p>
            <h1 class="h1 letter-L">Let’s talk</h1>
          </div>

          <div class="contact-hero__details">
            <div class="contact-hero__col">
              <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;General enquiries</p>
              <p class="p1"><a :href="`mailto:${EMAIL}`" class="contact-link">{{ EMAIL }}</a></p>
              <p class="p1"><a :href="PHONE_HREF" class="contact-link">{{ PHONE_LABEL }}</a></p>
            </div>
            <div class="contact-hero__col">
              <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;Studio</p>
              <p class="p5">Boredlabs</p>
              <p class="p5">AI Film Studio</p>
            </div>
          </div>

          <button
            type="button"
            class="contact-hero__down"
            aria-label="Scroll to content"
            @click="onScrollDown"
          >
            <svg viewBox="0 0 19 22" fill="currentColor" aria-hidden="true">
              <path d="M2.12 10.392 9.384 17.624l7.232-7.264 1.76 1.696-8.992 8.992-8.992-8.96zM10.696.568v18.4H8.04V.568z" />
            </svg>
          </button>
        </div>

        <div class="contact-hero__fg">
          <figure class="contact-hero__fg-fig bg-loading">
            <MediaSlot slot-id="VID-HOME-HERO" :autoplay-in-view="true" />
          </figure>
          <span class="contact-hero__fg-inner acetate" aria-hidden="true" />
          <div class="contact-hero__fg-inner contact-hero__fg-inner--content p7 ttu fw440">
            <p>The Lab</p>
            <p>Boredlabs © MMXXVI</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Details -->
    <section id="contact-details" class="contact-details">
      <div class="gutters">
        <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;Work with us</p>
        <p class="contact-details__intro h3">
          Have a brief that deserves a better film? Tell us about the story, the audience and
          the communication objective, and we’ll scope it with you.
        </p>
      </div>

      <div class="contact-details__list grid">
        <div v-for="col in details" :key="col.title" class="contact-details__item">
          <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;{{ col.label }}</p>
          <h2 class="contact-details__title h4 ttu">{{ col.title }}</h2>
          <div class="contact-details__rows">
            <div v-for="row in col.items" :key="row.subtitle" class="contact-details__row">
              <p class="p7 ttu fw440">{{ row.subtitle }}</p>
              <p v-for="line in row.lines" :key="line" class="p5">
                <a v-if="row.href" :href="row.href" class="contact-link">{{ line }}</a>
                <template v-else>{{ line }}</template>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQs -->
    <section class="contact-faqs">
      <div class="gutters">
        <p class="section-title p7 ttu fw440"><span class="fw300">/</span>&nbsp;Ask us</p>
        <h2 class="h1 letter-F">FAQs</h2>
      </div>

      <div class="contact-faqs__grid grid">
        <ul class="contact-faqs__list">
          <li
            v-for="(faq, idx) in faqs"
            :key="faq.q"
            class="accordion"
            :class="{ 'accordion--open': openFaq === idx }"
          >
            <button
              type="button"
              class="accordion__header"
              :aria-expanded="openFaq === idx"
              @click="toggleFaq(idx)"
            >
              <span class="accordion__title h5 fw470">{{ faq.q }}</span>
              <svg class="accordion__svg" viewBox="0 0 19 22" fill="currentColor" aria-hidden="true">
                <path d="M2.12 10.392 9.384 17.624l7.232-7.264 1.76 1.696-8.992 8.992-8.992-8.96zM10.696.568v18.4H8.04V.568z" />
              </svg>
            </button>
            <div class="accordion__content">
              <div class="accordion__inner">
                <span class="accordion__id p7 fw440">[ {{ String(idx + 1).padStart(2, '0') }} ]</span>
                <p class="p5">{{ faq.a }}</p>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <SiteFooter :has-cta="false" />
  </main>
</template>

<style scoped>
.route-contact {
  background-color: transparent;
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

.contact-link {
  position: relative;
}

.contact-link::after {
  background-color: currentColor;
  bottom: 0;
  content: '';
  height: 0.1rem;
  left: 0;
  position: absolute;
  width: 100%;
}

@media (hover: hover) {
  .contact-link::after {
    transform: scaleX(0);
    transform-origin: right;
  }

  .contact-link:hover::after {
    transform: scaleX(1);
    transform-origin: left;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .contact-link::after {
    transition: transform 0.8s var(--ease-expo-out);
  }
}

/* Hero (reference: content sheet inset from the left, red-tinted media bottom-right) */
.contact-hero {
  background-color: var(--c-canvas);
  height: 100svh;
  overflow: clip;
  position: relative;
}

.contact-hero__sticky {
  height: 100%;
  position: relative;
}

.contact-hero__wrapper {
  background-color: var(--c-veil);
  bottom: 0;
  display: flex;
  flex-direction: column;
  left: 0.8rem;
  padding: 0.8rem;
  position: absolute;
  right: 0;
  top: 8rem;
  z-index: 1;
}

@media (min-width: 1024px) {
  .contact-hero__wrapper {
    left: 11.52778vw;
    padding: 0.46296vw;
    top: 11.18056vw;
  }
}

.contact-hero__details {
  display: flex;
  flex-direction: column;
  padding-top: 4rem;
  row-gap: 2.4rem;
}

@media (min-width: 1024px) {
  .contact-hero__details {
    max-width: 30vw;
    padding-top: 6.94444vw;
    row-gap: 1.85185vw;
  }
}

.contact-hero__down {
  bottom: 1.3rem;
  color: var(--c-ink);
  display: flex;
  height: 9.1rem;
  left: 0.8rem;
  position: absolute;
  width: 7.9rem;
}

.contact-hero__down svg {
  height: 100%;
  width: 100%;
}

@media (min-width: 1024px) {
  .contact-hero__down {
    bottom: 0.5787vw;
    height: 9.43287vw;
    left: 0.46296vw;
    width: 8.21759vw;
  }
}

.contact-hero__fg {
  display: none;
}

@media (min-width: 1024px) {
  .contact-hero__fg {
    bottom: 0;
    display: block;
    height: 48.6%;
    position: absolute;
    right: 0;
    width: 54.65vw;
    z-index: 2;
  }
}

.contact-hero__fg-fig {
  height: 100%;
  position: relative;
}

.contact-hero__fg-inner {
  bottom: 0;
  height: 100%;
  left: auto;
  position: absolute;
  right: 0;
  top: auto;
  width: 32.7vw;
}

.contact-hero__fg-inner--content {
  color: var(--c-paper);
  display: flex;
  justify-content: space-between;
  padding: 0.23148vw;
}

/* Details */
.contact-details {
  padding-bottom: 16rem;
  padding-top: 1.6rem;
}

@media (min-width: 1024px) {
  .contact-details {
    padding-bottom: 18.51852vw;
    padding-top: 0;
  }
}

.contact-details__intro {
  max-width: 100%;
  padding-bottom: 12rem;
}

@media (min-width: 1024px) {
  .contact-details__intro {
    max-width: 82%;
    padding-bottom: 18.51852vw;
  }
}

.contact-details__list {
  row-gap: 6.4rem;
}

.contact-details__item {
  grid-column: 1 / -1;
}

@media (min-width: 1024px) {
  .contact-details__item {
    grid-column: span 3;
  }
}

.contact-details__title {
  padding-bottom: 2.4rem;
}

@media (min-width: 1024px) {
  .contact-details__title {
    padding-bottom: 1.62037vw;
  }
}

.contact-details__rows {
  display: flex;
  flex-direction: column;
  row-gap: 2.4rem;
}

@media (min-width: 1024px) {
  .contact-details__rows {
    row-gap: 1.62037vw;
  }
}

.contact-details__row {
  display: flex;
  flex-direction: column;
  row-gap: 0.6rem;
}

/* FAQs */
.contact-faqs {
  padding-bottom: 16rem;
}

@media (min-width: 1024px) {
  .contact-faqs {
    padding-bottom: 18.51852vw;
  }
}

.contact-faqs__grid {
  padding-top: 8rem;
}

@media (min-width: 1024px) {
  .contact-faqs__grid {
    padding-top: 18.51852vw;
  }
}

.contact-faqs__list {
  grid-column: 1 / -1;
}

@media (min-width: 1024px) {
  .contact-faqs__list {
    grid-column: 4 / span 6;
  }
}

.accordion {
  border-bottom: 0.1rem solid currentColor;
}

.accordion__header {
  align-items: center;
  color: currentColor;
  display: flex;
  justify-content: space-between;
  padding: 1rem 0;
  text-align: left;
  width: 100%;
}

@media (min-width: 1024px) {
  .accordion__header {
    padding: 0.69444vw 0;
  }
}

.accordion__svg {
  flex: 0 0 auto;
  height: 2.1rem;
  width: 1.8rem;
}

@media (min-width: 1024px) {
  .accordion__svg {
    height: 1.38889vw;
    width: 1.21528vw;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .accordion__svg {
    transition: transform 0.6s var(--ease-quart-out);
  }
}

.accordion--open .accordion__svg {
  transform: rotate(-180deg);
}

.accordion__content {
  display: grid;
  grid-template-rows: 0fr;
}

@media (prefers-reduced-motion: no-preference) {
  .accordion__content {
    transition: grid-template-rows 0.6s var(--ease-quart-out);
  }
}

.accordion--open .accordion__content {
  grid-template-rows: 1fr;
}

.accordion__inner {
  column-gap: 1.6rem;
  display: flex;
  overflow: hidden;
}

.accordion--open .accordion__inner {
  padding-bottom: 2.4rem;
}

@media (min-width: 1024px) {
  .accordion__inner {
    column-gap: 1.62037vw;
  }

  .accordion--open .accordion__inner {
    padding-bottom: 2.31481vw;
  }

  .accordion__inner .p5 {
    max-width: 60%;
  }
}

.accordion__id {
  flex: 0 0 auto;
  padding-top: 0.2em;
}
</style>
