<script setup lang="ts">
import { getMediaSlot } from '~/data/media-manifest'

withDefaults(
  defineProps<{
    hasCta?: boolean
  }>(),
  {
    hasCta: true,
  },
)

const { scrollTo, getInstance } = useLenis()
const footerIllustration = computed(() => getMediaSlot('IMG-FOOTER-ILLUSTRATION'))
const { reducedMotion } = useReducedMotion()
const nuxtApp = useNuxtApp()

const containerRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const wrapperRef = ref<HTMLElement | null>(null)
const svgWrapperRef = ref<HTMLElement | null>(null)
const contentWrapperRef = ref<HTMLElement | null>(null)

const isCreditsOpen = ref(false)
const openAccordions = ref<Record<string, boolean>>({
  address: false,
  socials: false,
  nav: false,
})
const newsletterEmail = ref('')
const newsletterMessage = ref('')

const year = new Date().getFullYear()

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Our Work', to: '/work' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const socialLinks = [
  { label: 'Instagram', href: '#instagram' },
  { label: 'YouTube', href: '#youtube' },
  { label: 'LinkedIn', href: '#linkedin' },
  { label: 'X / Twitter', href: '#x' },
]

const toggleAccordion = (key: string) => {
  openAccordions.value[key] = !openAccordions.value[key]
}

const syncPadding = () => {
  if (!containerRef.value || !contentRef.value) return
  const rect = contentRef.value.getBoundingClientRect()
  const extra = window.innerWidth < 1024 ? 24 : 8
  containerRef.value.style.paddingBottom = `${Math.ceil(rect.height) + extra}px`
  ;(nuxtApp.$ScrollTrigger as { refresh?: () => void } | undefined)?.refresh?.()
}

useWindowResize(syncPadding)

watch(
  openAccordions,
  async () => {
    await nextTick()
    syncPadding()
  },
  { deep: true },
)

onMounted(async () => {
  await nextTick()
  syncPadding()
  document.fonts?.ready.then(syncPadding)
  nuxtApp.hook('page:transition:finish', syncPadding)
})

useScrollTrigger(
  ({ gsap, mm, ScrollTrigger }) => {
    if (!wrapperRef.value || !svgWrapperRef.value || !contentWrapperRef.value) return
    const wrapperEl = wrapperRef.value

    // The tilt starts when the wordmark reaches the top ("top top"), but that
    // point can sit below the page's max scroll when the footer is short, and
    // then the tilt never plays. Clamp it so there's always a scrub range
    // (the reference plays it over roughly the last 11% of a viewport).
    const tiltStart = () => {
      const natural = wrapperEl.getBoundingClientRect().top + window.scrollY
      const max = ScrollTrigger.maxScroll(window)
      return Math.max(0, Math.min(natural, max - window.innerHeight * 0.12))
    }

    mm.add('(max-width: 1023px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperEl,
          start: tiltStart,
          end: 'max',
          scrub: true,
        },
      })
      tl.to(
        svgWrapperRef.value,
        {
          xPercent: -14,
          yPercent: -40,
          rotate: -6,
          transformOrigin: 'top left',
          ease: 'power1.inOut',
        },
        0,
      )
    })

    mm.add('(min-width: 1024px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperEl,
          start: tiltStart,
          end: 'max',
          scrub: true,
        },
      })
      tl.to(
        svgWrapperRef.value,
        {
          xPercent: -7,
          rotate: -6,
          transformOrigin: 'top left',
          ease: 'power1.inOut',
        },
        0,
      )
    })

    gsap
      .timeline({
        scrollTrigger: {
          trigger: wrapperRef.value,
          start: 'bottom bottom',
          end: 'max',
          scrub: true,
        },
      })
      .fromTo(contentWrapperRef.value, { yPercent: 15 }, { yPercent: 0 }, 0)
  },
  { scope: containerRef },
)

const toggleCredits = () => {
  if (isCreditsOpen.value) {
    isCreditsOpen.value = false
    return
  }
  const lenis = getInstance()
  if (lenis) {
    scrollTo(lenis.limit, { duration: 0.8 })
  } else if (import.meta.client) {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })
  }
  isCreditsOpen.value = true
}

const onBlink = (e: MouseEvent) => {
  if (reducedMotion.value) return
  const gsap = nuxtApp.$gsap as any
  const target = e.currentTarget as HTMLElement | null
  if (!gsap?.effects?.blink || !target) return
  gsap.killTweensOf(target)
  gsap.effects.blink(target, { hasClearProps: true })
}

const onBackToTop = () => {
  scrollTo(0, { duration: 1.2 })
}

const onSubmitNewsletter = () => {
  if (!newsletterEmail.value.trim()) return
  newsletterMessage.value = 'Subscribed (demo).'
  newsletterEmail.value = ''
}
</script>

<template>
  <footer
    ref="containerRef"
    class="footer"
    :class="{ 'footer--credits-open': isCreditsOpen }"
  >
    <!-- Giant Footer CTA -->
    <div v-if="hasCta" class="footer__wrapper footer__wrapper--cta gutters">
      <NuxtLink to="/contact" class="footer-cta h1">
        <span class="footer-cta__label">
          <span class="footer-cta__label-mask" data-label="Let’s Talk">
            <span class="footer-cta__label-text">Let’s Talk</span>
          </span>
        </span>
        <span class="footer-cta__arrow-wrap" aria-hidden="true">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 22 19"
            class="footer-cta__svg footer-cta__svg--clone"
          >
            <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
          </svg>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 22 19"
            class="footer-cta__svg footer-cta__svg--main"
          >
            <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
          </svg>
        </span>
      </NuxtLink>
    </div>

    <!-- Tilting Wordmark Layer -->
    <div ref="wrapperRef" class="footer__wrapper">
      <div ref="svgWrapperRef" class="footer__svg-wrapper gutters">
        <span class="footer__wordmark" aria-label="BOREDLAB">BOREDLAB</span>
      </div>
    </div>

    <!-- Sticky Signal-Red Panel -->
    <div class="footer__scroller">
      <div class="footer__sticky">
        <div ref="contentWrapperRef" class="footer__sticky-inner">
          <div ref="contentRef" class="footer__content grid">
            <!-- Col 1-3: Contact -->
            <div class="footer-col footer-col--contact">
              <p class="section-title p7 ttu fw440">/ REACH OUT</p>
              <div class="footer-col__copy footer-col__copy--inline p1">
                <p><a href="mailto:monu@theboredmonkey.com">monu@theboredmonkey.com</a></p>
                <p>/ <a href="tel:+919004254057">+91 9004254057</a></p>
              </div>
            </div>

            <!-- Col 6-9: Address, Socials, Nav -->
            <div class="footer__inner">
              <div
                class="footer-col footer-col--address footer-col--mobile-acc"
                :class="{ 'footer-col--mobile-acc-open': openAccordions.address }"
              >
                <button
                  type="button"
                  class="footer-col__title"
                  :aria-expanded="openAccordions.address"
                  @click="toggleAccordion('address')"
                >
                  <span class="section-title p7 ttu fw440"><i class="fw300">/</i>&nbsp;Find us</span>
                  <svg class="footer-col__svg" viewBox="0 0 19 22" fill="currentColor" aria-hidden="true">
                    <path d="M2.12 10.392 9.384 17.624l7.232-7.264 1.76 1.696-8.992 8.992-8.992-8.96zM10.696.568v18.4H8.04V.568z" />
                  </svg>
                </button>
                <div class="footer-col__wrapper">
                  <div class="footer-col__inner">
                    <a href="/contact" class="footer-col__copy-link p5">
                      <p>
                        <span class="footer__address-line">Boredlabs</span>
                        <span class="footer__address-line">AI Film Studio</span>
                        <span class="footer__address-line">Great films don’t always</span>
                        <span class="footer__address-line">need a shoot.</span>
                      </p>
                    </a>
                  </div>
                </div>
              </div>

              <div
                class="footer-col footer-col--mobile-acc"
                :class="{ 'footer-col--mobile-acc-open': openAccordions.socials }"
              >
                <button
                  type="button"
                  class="footer-col__title"
                  :aria-expanded="openAccordions.socials"
                  @click="toggleAccordion('socials')"
                >
                  <span class="section-title p7 ttu fw440"><i class="fw300">/</i>&nbsp;Social</span>
                  <svg class="footer-col__svg" viewBox="0 0 19 22" fill="currentColor" aria-hidden="true">
                    <path d="M2.12 10.392 9.384 17.624l7.232-7.264 1.76 1.696-8.992 8.992-8.992-8.96zM10.696.568v18.4H8.04V.568z" />
                  </svg>
                </button>
                <div class="footer-col__wrapper">
                  <div class="footer-col__inner">
                    <ul class="footer-col__list">
                      <li v-for="s in socialLinks" :key="s.label" class="footer-col__list-item p5">
                        <a :href="s.href" class="footer-col__link">{{ s.label }}</a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div
                class="footer-col footer-col--nav footer-col--mobile-acc"
                :class="{ 'footer-col--mobile-acc-open': openAccordions.nav }"
              >
                <button
                  type="button"
                  class="footer-col__title"
                  :aria-expanded="openAccordions.nav"
                  @click="toggleAccordion('nav')"
                >
                  <span class="section-title p7 ttu fw440"><i class="fw300">/</i>&nbsp;Nav</span>
                  <svg class="footer-col__svg" viewBox="0 0 19 22" fill="currentColor" aria-hidden="true">
                    <path d="M2.12 10.392 9.384 17.624l7.232-7.264 1.76 1.696-8.992 8.992-8.992-8.96zM10.696.568v18.4H8.04V.568z" />
                  </svg>
                </button>
                <div class="footer-col__wrapper">
                  <div class="footer-col__inner">
                    <ul class="footer-col__list">
                      <li v-for="item in navLinks" :key="item.to" class="footer-col__list-item p5">
                        <NuxtLink
                          :to="item.to"
                          class="footer-col__link"
                          @click="(e: MouseEvent) => { if (item.to === '/' && $route.path === '/') { e.preventDefault(); scrollTo(0, { duration: 0.9, force: true }) } }"
                        >{{ item.label }}</NuxtLink>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- Newsletter -->
            <div class="footer__newsletter">
              <form class="newsletter" @submit.prevent="onSubmitNewsletter">
                <p v-if="newsletterMessage" class="newsletter__message p7 ttu">{{ newsletterMessage }}</p>
                <div class="form-input">
                  <div class="form-input__el-wrapper">
                    <input
                      v-model="newsletterEmail"
                      type="email"
                      class="form-input__el h3"
                      placeholder="Newsletter"
                      aria-label="Newsletter email"
                    >
                    <button type="submit" class="newsletter__btn" aria-label="Submit newsletter subscription form">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="currentColor"
                        viewBox="0 0 22 19"
                        class="newsletter__svg"
                        aria-hidden="true"
                      >
                        <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <!-- Bottom Links -->
            <div class="footer__bottom p4 ttu fw440 slash-light">
              <p class="footer__copyrights">
                <span>THE BORED LAB </span>&copy; {{ year }}
              </p>
              <i class="footer__copyrights-slash">&nbsp;/&nbsp;</i>
              <button
                type="button"
                class="footer__credits p4 ttu fw440"
                @click="toggleCredits"
                @mouseenter="onBlink"
              >
                Site Credits
              </button>
              <i>&nbsp;/&nbsp;</i>
              <NuxtLink to="/contact" @mouseenter="onBlink">Privacy</NuxtLink>
              <i>&nbsp;/&nbsp;</i>
              <button type="button" class="back-to-top p4 ttu fw440" @click="onBackToTop">
                Up
              </button>
            </div>

            <!-- Footer Illustration (renders when asset is uploaded) -->
            <figure v-if="footerIllustration.src" class="footer__fig">
              <MediaSlot slot-id="IMG-FOOTER-ILLUSTRATION" :is-fit="false" />
            </figure>
          </div>
        </div>
      </div>
    </div>

    <!-- Credits Drawer Underneath -->
    <div class="footer-credits gutters">
      <p class="footer-credits__title h1 letter-C">Credits</p>
      <div class="footer-credits__copy p6 ttu">
        <p><strong>DIRECTION</strong> THE BORED LAB &bull; <strong>DESIGN &amp; MOTION</strong> DEMO CREDITS</p>
      </div>
      <button
        type="button"
        class="footer-credits__btn"
        aria-label="Close credits"
        @click="toggleCredits"
      />
    </div>
  </footer>
</template>

<style scoped>
.footer {
  overflow: clip;
  position: relative;
}

.footer ::selection {
  background-color: var(--c-paper);
  color: var(--c-signal);
}

.footer__wrapper {
  position: relative;
  z-index: 3;
}

.footer__wrapper--cta {
  background-color: var(--c-paper);
  z-index: 4;
}

.footer-cta {
  align-items: center;
  color: currentColor;
  display: flex;
  justify-content: space-between;
  position: relative;
}

.footer-cta__label {
  display: flex;
  position: relative;
}

.footer-cta__label-mask {
  display: inline-block;
  overflow: hidden;
  padding: 0 0.06em;
  position: relative;
}

.footer-cta__label-mask::before {
  background-color: var(--c-signal);
  bottom: 0.04em;
  content: '';
  height: 0.24em;
  left: 0;
  position: absolute;
  right: 0;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.65s var(--ease-expo-out);
  z-index: 0;
}

.footer-cta__label-text {
  display: inline-block;
  position: relative;
  transition: transform 0.65s var(--ease-expo-out);
  z-index: 1;
}

.footer-cta__label-mask::after {
  content: attr(data-label);
  left: 0.06em;
  position: absolute;
  top: 0;
  transform: translateY(108%);
  transition: transform 0.65s var(--ease-expo-out);
  white-space: nowrap;
  z-index: 1;
}

.footer-cta__label::before {
  background-color: currentColor;
  bottom: -0.86806vw;
  content: '';
  height: 0.1rem;
  left: 0.072em;
  position: absolute;
  right: -0.065em;
  transform-origin: left;
  transition: transform 0.8s var(--ease-expo-out) 0.2s;
}

.footer-cta__arrow-wrap {
  display: flex;
  overflow: hidden;
  position: relative;
}

.footer-cta__svg {
  height: 5rem;
  left: 0.3rem;
  position: relative;
  transition: transform 0.8s var(--ease-expo-out);
  width: 5.8rem;
}

@media (min-width: 1024px) {
  .footer-cta__svg {
    height: 8.96991vw;
    left: 0.5787vw;
    width: 10.70602vw;
  }
}

.footer-cta__svg--clone {
  display: none;
  left: 0;
  position: absolute;
  top: 50%;
  transform: translate(-100%, -50%);
  transition-duration: 0.4s;
}

@media (hover: hover) {
  .footer-cta__svg--clone {
    display: flex;
  }

  .footer-cta:hover .footer-cta__label::before {
    transform: scaleX(0);
    transform-origin: right;
    transition-delay: 0s;
  }

  .footer-cta:hover .footer-cta__label-mask::before {
    transform: scaleX(1);
    transition-delay: 0.08s;
  }

  .footer-cta:hover .footer-cta__label-text {
    transform: translateY(-108%);
  }

  .footer-cta:hover .footer-cta__label-mask::after {
    transform: translateY(0);
  }

  .footer-cta:hover .footer-cta__svg--main {
    transform: translate(100%);
  }

  .footer-cta:hover .footer-cta__svg--clone {
    color: var(--c-signal);
    transform: translateY(-50%);
    transition-delay: 0.15s;
    transition-duration: 0.8s;
  }
}

.footer__svg-wrapper {
  background-color: var(--c-paper);
  margin-bottom: 0.8rem;
  padding-bottom: 0.8rem;
  padding-top: 8rem;
  position: relative;
}

@media (min-width: 1024px) {
  .footer__svg-wrapper {
    margin-bottom: 0.46296vw;
    padding-bottom: 0.46296vw;
    padding-top: 17.36111vw;
  }
}

.footer__wordmark {
  color: currentColor;
  display: block;
  font-family: var(--font-sans);
  font-size: 18.8vw;
  font-weight: 900;
  letter-spacing: -0.055em;
  line-height: 0.78;
  text-align: center;
  text-transform: uppercase;
  transform: scaleY(1.06);
  transform-origin: center bottom;
  user-select: none;
  white-space: nowrap;
  width: 100%;
}

.footer__scroller {
  bottom: 0;
  left: 0;
  position: absolute;
  right: 0;
  top: -50vh;
}

.footer__sticky {
  display: flex;
  height: 100dvh;
  position: sticky;
  top: 0;
  z-index: 2;
}

@media (prefers-reduced-motion: no-preference) {
  .footer__sticky {
    transition: transform 1s var(--ease-expo-out);
  }
}

.footer--credits-open .footer__sticky {
  transform: translate(5%, -24rem) rotate(-3deg);
}

@media (min-width: 1024px) {
  .footer--credits-open .footer__sticky {
    transform: translate(5%, -16.2037vw) rotate(-6deg);
  }
}

.footer__sticky-inner {
  align-items: flex-end;
  background-color: var(--c-signal);
  display: flex;
  inset: 0;
  position: absolute;
}

.footer__sticky-inner::before {
  background-color: var(--c-signal);
  bottom: calc(100% - 0.1rem);
  content: '';
  height: 10vh;
  left: 0;
  position: absolute;
  right: 0;
}

.footer__content {
  background-color: var(--c-signal);
  color: var(--c-ink);
  position: relative;
  top: 0.1rem;
}

.footer__fig {
  bottom: 0;
  filter: grayscale(0.3);
  left: 20.51282vw;
  mix-blend-mode: multiply;
  opacity: 0.12;
  pointer-events: none;
  position: absolute;
  width: 138.46154vw;
}

@media (min-width: 1024px) {
  .footer__fig {
    left: 29%;
    opacity: 0.18;
    width: 26.04167vw;
  }
}

.footer__inner {
  grid-column: 1 / span 5;
  padding-bottom: 4.8rem;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .footer__inner {
    column-gap: 6.42361vw;
    display: flex;
    grid-column: 6 / span 4;
    padding-bottom: 7.98611vw;
  }
}

.footer-col {
  grid-column: 1 / span 5;
  position: relative;
  z-index: 1;
}

.footer-col--contact {
  padding-bottom: 3rem;
}

@media (min-width: 1024px) {
  .footer-col--contact {
    grid-column: 1 / span 3;
    padding-bottom: unset;
  }

  .footer-col--address {
    max-width: 14.87269vw;
  }

  .footer-col--nav {
    padding-left: 1.62037vw;
  }
}

.footer-col__title {
  color: currentColor;
  display: flex;
  width: 100%;
}

.footer-col__svg {
  display: none;
}

@media (max-width: 1023px) {
  .footer-col--mobile-acc .footer-col__title {
    border-bottom: 0.1rem solid;
    justify-content: space-between;
    margin-bottom: 1.6rem;
  }

  .footer-col--mobile-acc .footer-col__title .fw300 {
    display: none;
  }

  .footer-col--mobile-acc .footer-col__title .section-title {
    font-size: 2.4rem;
    letter-spacing: -0.01em;
    line-height: 0.95;
    padding-bottom: 1rem;
    text-transform: inherit;
  }

  .footer-col--mobile-acc .footer-col__svg {
    display: flex;
    height: 2.1rem;
    transition: transform 0.6s var(--ease-quart-out);
    width: 1.8rem;
  }

  .footer-col--mobile-acc-open .footer-col__svg {
    transform: rotate(-180deg);
  }

  .footer-col--mobile-acc .footer-col__wrapper {
    height: 0;
    overflow: hidden;
  }

  .footer-col--mobile-acc-open .footer-col__wrapper {
    height: auto;
  }

  .footer-col--mobile-acc:not(:last-child) .footer-col__inner {
    padding-bottom: 3rem;
  }
}

.footer-col__list {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
}

.footer-col__copy--inline a,
.footer-col__link,
.footer__address-line {
  position: relative;
}

.footer-col__copy--inline a::after,
.footer-col__link::after,
.footer__address-line::after {
  background-color: currentColor;
  bottom: 0;
  content: '';
  height: 0.1rem;
  left: 0;
  position: absolute;
  transition: transform 0.8s var(--ease-expo-out);
  width: 100%;
}

@media (hover: hover) {
  .footer-col__copy--inline a::after,
  .footer-col__link::after,
  .footer__address-line::after {
    transform: scaleX(0);
    transform-origin: right;
  }

  .footer-col__copy--inline a:hover::after,
  .footer-col__link:hover::after,
  .footer-col__copy-link:hover .footer__address-line::after {
    transform: scaleX(1);
    transform-origin: left;
  }
}

.footer-col__copy-link p {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
}

.footer__newsletter {
  grid-column: 1 / span 5;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .footer__newsletter {
    grid-column: 1 / span 4;
    max-width: 35.24306vw;
    padding-bottom: 0.46296vw;
  }
}

.newsletter {
  color: var(--c-ink);
  position: relative;
}

.form-input {
  border-bottom: 0.1rem solid;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.form-input__el-wrapper {
  display: flex;
  position: relative;
  width: 100%;
}

.form-input__el {
  background-color: transparent;
  border: none;
  color: currentColor;
  padding-right: 4.8rem;
  width: 100%;
}

@media (min-width: 1024px) {
  .form-input__el {
    padding-right: 4.05093vw;
  }
}

.form-input__el::placeholder {
  color: var(--c-ink);
  font-weight: 470;
}

.form-input__el:-webkit-autofill {
  -webkit-text-fill-color: var(--c-ink);
  background-color: var(--c-signal);
  transition: background-color 5000s;
}

.newsletter__message {
  bottom: 100%;
  left: 0;
  position: absolute;
}

.newsletter__btn {
  align-items: center;
  color: currentColor;
  display: flex;
  justify-content: flex-end;
  min-height: 4.4rem;
  min-width: 4.4rem;
  padding: 1.1rem 0 1.1rem 1.9rem;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

.newsletter__svg {
  height: 2.2rem;
  width: 2.5rem;
}

@media (min-width: 1024px) {
  .newsletter__svg {
    height: 3.06713vw;
    width: 3.47222vw;
  }
}

.footer__bottom {
  display: flex;
  grid-column: 1 / span 5;
  padding-bottom: 0.8rem;
  padding-top: 2.4em;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .footer__bottom {
    align-items: flex-end;
    grid-column: 6 / span 4;
    justify-content: flex-end;
    padding-bottom: 0.46296vw;
    padding-right: 0.46296vw;
  }
}

@media (max-width: 1023px) {
  .footer__copyrights span,
  .footer__copyrights-slash {
    display: none;
  }
}

.footer__credits {
  margin-left: auto;
}

@media (min-width: 1024px) {
  .footer__credits {
    margin-left: unset;
  }
}

.back-to-top {
  color: currentColor;
  display: flex;
}

.footer-credits {
  background-color: var(--c-canvas);
  bottom: 0;
  display: flex;
  flex-direction: column;
  height: 50lvh;
  justify-content: flex-end;
  left: 0;
  padding-bottom: 0.8rem;
  position: absolute;
  right: 0;
  row-gap: 0.8rem;
  z-index: 1;
}

@media (min-width: 1024px) {
  .footer-credits {
    align-items: flex-end;
    flex-direction: row;
    padding-bottom: 0.23148vw;
    padding-right: 0.92593vw;
  }
}

@media (max-width: 1023px) {
  .footer-credits__title.h1 {
    font-size: 4rem;
  }
}

@media (min-width: 1024px) {
  .footer-credits__title {
    margin-right: auto;
  }
}

.footer-credits__copy {
  position: relative;
  text-align: justify;
  z-index: 3;
}

.footer-credits__copy strong {
  border-bottom: 0.2rem solid var(--c-signal);
  color: var(--c-ink);
  font-weight: 600;
}

.footer-credits__btn {
  bottom: 0;
  height: 24rem;
  left: 0;
  position: absolute;
  right: 0;
  z-index: 2;
}

@media (min-width: 1024px) {
  .footer-credits__btn {
    height: 16.2037vw;
  }
}
</style>
