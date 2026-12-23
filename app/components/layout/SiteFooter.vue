<script setup lang="ts">
withDefaults(
  defineProps<{
    hasCta?: boolean
    variant?: 'contact' | 'nav'
  }>(),
  {
    hasCta: true,
    variant: 'contact',
  },
)

const navLinks = [
  { num: '01', label: 'Home', sub: 'Back to stage', to: '/' },
  { num: '02', label: 'About', sub: 'The AI studio', to: '/about' },
  { num: '03', label: 'Contact', sub: 'Start a project', to: '/#contact' },
]

const route = useRoute()
const { scrollTo } = useLenis()
const { setTheme } = useHeaderTheme()
const year = new Date().getFullYear()

const wrapperRef = ref<HTMLElement | null>(null)
const giantTextRef = ref<HTMLElement | null>(null)
const headingRef = ref<HTMLElement | null>(null)
const linksRef = ref<HTMLElement | null>(null)

const marqueeItems = [
  'AI Film Studio',
  'Great films don’t always need a shoot',
  'AI Ad Films',
  'Product & CGI-Style Films',
  'Brand Films',
  'Vertical Concepts',
]

const socialLinks = [
  { label: 'Instagram', href: '#instagram' },
  { label: 'LinkedIn', href: '#linkedin' },
  { label: 'X / Twitter', href: '#x' },
]

const onBackToTop = () => {
  scrollTo(0, { duration: 1.2, force: true })
}

let inFooter = false
const syncFooterHeaderTheme = () => {
  const el = wrapperRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const nowInFooter = rect.top <= 80 && rect.bottom > 0
  if (nowInFooter) {
    inFooter = true
    setTheme('dark')
  } else if (inFooter) {
    inFooter = false
    setTheme('dark')
  }
}

onMounted(() => {
  syncFooterHeaderTheme()
  window.addEventListener('scroll', syncFooterHeaderTheme, { passive: true })
  window.addEventListener('resize', syncFooterHeaderTheme, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', syncFooterHeaderTheme)
  window.removeEventListener('resize', syncFooterHeaderTheme)
})

useScrollTrigger(
  ({ gsap }) => {
    if (!wrapperRef.value) return

    // Opened through Contact: the footer arrives with the page, already in
    // place, so there is no scroll-in to play.
    if (route.hash === '#contact') {
      syncFooterHeaderTheme()
      return
    }

    if (giantTextRef.value) {
      gsap.fromTo(
        giantTextRef.value,
        { y: '10vh', scale: 0.85, opacity: 0 },
        {
          y: '0vh',
          scale: 1,
          opacity: 1,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: wrapperRef.value,
            start: 'top 85%',
            end: 'bottom bottom',
            scrub: 1,
          },
        },
      )
    }

    const targets = [headingRef.value, linksRef.value].filter(Boolean)
    if (targets.length) {
      gsap.fromTo(
        targets,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrapperRef.value,
            start: 'top 55%',
            end: 'bottom bottom',
            scrub: 1,
          },
        },
      )
    }

    syncFooterHeaderTheme()
  },
  { scope: wrapperRef },
)
</script>

<template>
  <div class="footer-shell">
    <!-- Stitched Seam Marquee directly against the bottom of the section above (ReelPlayer) -->
    <div class="footer-marquee" aria-hidden="true">
      <div class="footer-marquee__track">
        <div v-for="copy in 6" :key="copy" class="footer-marquee__group">
          <template v-for="(item, idx) in marqueeItems" :key="`${copy}-${idx}`">
            <span class="footer-marquee__text">{{ item }}</span>
            <span class="footer-marquee__star" :class="{ 'footer-marquee__star--soft': idx % 2 === 1 }">✦</span>
          </template>
        </div>
      </div>
    </div>

    <div id="contact" ref="wrapperRef" class="footer-curtain">
      <footer class="cinematic-footer">
      <!-- Ambient Aurora Glow & Interactive DotGrid Background -->
      <div class="footer-aurora" aria-hidden="true" />
      <div class="footer-bg-dots" aria-hidden="true">
        <LazyDotGrid
          base-color="#e3ad20"
          active-color="#0b0b0b"
          shape="circle"
          :dot-size="4"
          :gap="22"
          :proximity="140"
          :strength="0.9"
          :bounce="0.6"
          :tension="0.35"
          :return-duration="0.8"
          :shock-radius="280"
          :shock-strength="4"
          :swell="0.8"
          :stretch="0.5"
          :glow="0.3"
          :fade="0.18"
          :opacity="0.7"
          :intro="false"
        />
      </div>

      <!-- Giant Parallax Watermark -->
      <div ref="giantTextRef" class="footer-giant-bg-text" aria-hidden="true">
        <BrandLogo class="footer-giant-bg-text__logo" />
      </div>

      <!-- 2. Main Center Content -->
      <div class="footer-center">
        <template v-if="variant === 'nav'">
          <p class="footer-eyebrow">/ CONTINUE EXPLORING</p>
          <h2 ref="headingRef" class="footer-heading footer-text-glow">
            Where Next
          </h2>

          <div ref="linksRef" class="footer-links">
            <nav class="footer-links__row footer-links__row--nav" aria-label="Footer navigation">
              <NuxtLink
                v-for="item in navLinks"
                :key="item.to"
                :to="item.to"
                class="footer-nav-card"
              >
                <span class="footer-nav-card__top">
                  <span class="footer-nav-card__num">{{ item.num }}</span>
                  <svg class="footer-nav-card__arrow" viewBox="0 0 22 19" fill="currentColor" aria-hidden="true">
                    <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
                  </svg>
                </span>
                <span class="footer-nav-card__label">{{ item.label }}</span>
                <span class="footer-nav-card__sub">{{ item.sub }}</span>
              </NuxtLink>
            </nav>
          </div>
        </template>

        <template v-else>
          <h2 ref="headingRef" class="footer-heading footer-text-glow">
            Let’s Talk
          </h2>

          <div ref="linksRef" class="footer-links">
            <!-- Primary Contact Pills -->
            <div class="footer-links__row footer-links__row--primary">
              <a
                href="mailto:monu@theboredmonkey.com"
                class="footer-glass-pill footer-pill--primary"
              >
                <svg class="footer-pill__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <span>monu@theboredmonkey.com</span>
              </a>

              <a
                href="tel:+919004254057"
                class="footer-glass-pill footer-pill--primary"
              >
                <svg class="footer-pill__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>+91 9004254057</span>
              </a>

              <a
                v-if="hasCta"
                href="mailto:monu@theboredmonkey.com?subject=Start%20a%20Project"
                class="footer-glass-pill footer-pill--primary footer-pill--accent"
              >
                <span class="footer-pill__dot" aria-hidden="true" />
                <span>Start a Project</span>
                <svg class="footer-pill__arrow" viewBox="0 0 22 19" fill="currentColor" aria-hidden="true">
                  <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
                </svg>
              </a>
            </div>

            <!-- Secondary Social Pills -->
            <div class="footer-links__row footer-links__row--secondary">
              <a
                v-for="s in socialLinks"
                :key="s.label"
                :href="s.href"
                class="footer-glass-pill footer-pill--secondary"
              >
                {{ s.label }}
              </a>
            </div>
          </div>
        </template>
      </div>

      <!-- 3. Bottom Bar / Credits -->
      <div class="footer-bottom">
        <div class="footer-bottom__copy">
          <span>THE BORED LAB &copy; {{ year }}</span>
          <span class="footer-bottom__sep" aria-hidden="true">/</span>
          <span class="footer-bottom__link">Privacy</span>
        </div>

        <MagneticButton
          as="button"
          type="button"
          class="footer-glass-pill footer-top-btn"
          aria-label="Back to top"
          @click="onBackToTop"
        >
          <svg class="footer-top-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </MagneticButton>
      </div>
    </footer>
    </div>
  </div>
</template>

<style scoped>
.footer-shell {
  background: var(--c-signal);
  clip-path: polygon(0 3.5vw, 100% 0, 100% 100%, 0 100%);
  margin-top: -3.5vw;
  overflow: hidden;
  padding-top: calc(3.5vw + 3.4rem);
  position: relative;
  width: 100%;
  z-index: 4;
}

.footer-curtain {
  clip-path: polygon(0% 0, 100% 0%, 100% 100%, 0 100%);
  height: 78vh;
  height: 78svh;
  position: relative;
  width: 100%;
  z-index: 4;
}

.cinematic-footer {
  /* Site palette: signal yellow sheet, ink type. */
  --f-bg: var(--c-signal);
  --f-fg: var(--c-ink);
  --f-muted: color-mix(in srgb, var(--c-ink) 72%, transparent);
  --f-accent: var(--c-ink);
  --pill-border: color-mix(in srgb, var(--c-ink) 28%, transparent);

  background-color: var(--f-bg);
  bottom: 0;
  color: var(--f-fg);
  display: flex;
  flex-direction: column;
  font-family: var(--font-sans);
  height: 86vh;
  height: 86svh;
  justify-content: space-between;
  left: 0;
  overflow: hidden;
  position: fixed;
  width: 100%;
  -webkit-font-smoothing: antialiased;
}

.cinematic-footer ::selection {
  background-color: var(--c-ink);
  color: var(--c-signal);
}

/* Ambient Aurora & Grid */
@keyframes footer-breathe {
  0% {
    opacity: 0.65;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.12);
  }
}

@keyframes footer-scroll-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(calc(-100% / 6)); /* one of the six copies */
  }
}

.footer-aurora {
  animation: footer-breathe 8s ease-in-out infinite alternate;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(255, 255, 255, 0.28) 0%,
    rgba(255, 240, 180, 0.12) 42%,
    transparent 70%
  );
  border-radius: 50%;
  filter: blur(80px);
  height: 60vh;
  left: 50%;
  pointer-events: none;
  position: absolute;
  top: 50%;
  width: 80vw;
  z-index: 0;
}

.footer-bg-dots {
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 0;
}

/* Giant Background Text */
/* The brand logo as a faint watermark, sunk slightly below the bottom edge. */
.footer-giant-bg-text {
  bottom: -3vw;
  color: var(--c-ink);
  left: 50%;
  line-height: 0;
  pointer-events: none;
  position: absolute;
  transform: translateX(-50%);
  user-select: none;
  white-space: nowrap;
  z-index: 0;
}

.footer-giant-bg-text__logo {
  display: block;
  height: auto;
  opacity: 0.08;
  width: 96vw;
}

/* Slanted Seam Marquee (-2deg, stitched along the exact 3.5vw -> 0 diagonal cut) */
.footer-marquee {
  background: var(--c-ink);
  border-bottom: 1px solid color-mix(in srgb, var(--c-paper) 20%, transparent);
  border-top: 1px solid color-mix(in srgb, var(--c-paper) 20%, transparent);
  left: 0;
  overflow: hidden;
  padding: 1.05rem 0;
  position: absolute;
  top: 1.75vw;
  transform: rotate(-2deg) scale(1.06);
  transform-origin: center center;
  width: 100%;
  z-index: 10;
}

@media (max-width: 767px) {
  .footer-marquee {
    padding: 0.75rem 0;
  }
}

.footer-marquee__track {
  animation: footer-scroll-marquee 40s linear infinite;
  color: color-mix(in srgb, var(--c-paper) 62%, transparent);
  display: flex;
  font-size: clamp(1.1rem, 0.75vw, 1.3rem);
  font-weight: 440;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  width: max-content;
}

.footer-marquee__group {
  align-items: center;
  display: flex;
  gap: 2.8rem;
  padding: 0 1.4rem;
}

.footer-marquee__text {
  white-space: nowrap;
}

.footer-marquee__star {
  color: var(--c-signal);
  opacity: 0.9;
}

.footer-marquee__star--soft {
  color: var(--c-paper);
  opacity: 0.45;
}

/* Main Center Content */
.footer-center {
  align-items: center;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  justify-content: center;
  margin: 4.5rem auto 0;
  max-width: 104rem;
  padding: 0 2rem;
  position: relative;
  width: 100%;
  z-index: 10;
}

.footer-heading {
  color: var(--f-fg);
  font-size: clamp(5.6rem, 9vw, 15.6rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 0.85;
  margin-bottom: clamp(2.2rem, 3.6vw, 4.4rem);
  text-align: center;
}

/* Flat type, as everywhere else on the site. */
.footer-text-glow {
  color: var(--f-fg);
}

.footer-links {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  width: 100%;
}

.footer-links__row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
}

.footer-links__row--primary {
  gap: 1.2rem;
}

.footer-links__row--secondary {
  gap: 0.9rem;
  margin-top: 0.4rem;
}

/* Glass Pill */
/* Flat outline pill: no glass, gradients or shadows. Fills with the signal colour on hover. */
.footer-glass-pill {
  background: transparent;
  border: 1px solid transparent;
  border-radius: 9999px;
  color: var(--f-fg);
  text-decoration: none;
  transition:
    background-color 0.4s var(--ease-expo-out),
    border-color 0.4s var(--ease-expo-out),
    color 0.4s var(--ease-expo-out);
}

.footer-glass-pill:hover,
.footer-glass-pill:focus-visible {
  background-color: var(--c-ink);
  border-color: var(--c-ink);
  color: var(--c-signal);
}

.footer-pill--primary {
  align-items: center;
  display: inline-flex;
  font-size: clamp(1.5rem, 1.25vw, 2rem);
  font-weight: 440;
  gap: 0.9rem;
  letter-spacing: -0.01em;
  padding: 1.2rem 2.2rem;
}

.footer-eyebrow {
  font-size: 1.15rem;
  font-weight: 500;
  letter-spacing: 0.22em;
  opacity: 0.65;
  text-transform: uppercase;
}

.footer-links__row--nav {
  display: grid;
  gap: 1.2rem;
  grid-template-columns: repeat(3, minmax(18rem, 24rem));
  justify-content: center;
  width: min(100%, 78rem);
}

@media (max-width: 767px) {
  .footer-links__row--nav {
    grid-template-columns: 1fr;
    max-width: 34rem;
  }
}

.footer-nav-card {
  border: 1px solid rgba(11, 11, 11, 0.24);
  border-radius: 1.4rem;
  color: var(--f-fg);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.8rem 2rem;
  text-align: left;
  text-decoration: none;
  transition:
    background-color 0.4s var(--ease-expo-out),
    border-color 0.4s var(--ease-expo-out),
    color 0.4s var(--ease-expo-out),
    transform 0.4s var(--ease-expo-out);
}

.footer-nav-card:hover,
.footer-nav-card:focus-visible {
  background-color: var(--c-ink);
  border-color: var(--c-ink);
  color: var(--c-signal);
  transform: translateY(-0.3rem);
}

.footer-nav-card__top {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.6rem;
}

.footer-nav-card__num {
  font-size: 1.2rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  opacity: 0.55;
}

.footer-nav-card__arrow {
  height: 1.4rem;
  transition: transform 0.35s var(--ease-expo-out);
  width: 1.6rem;
}

.footer-nav-card:hover .footer-nav-card__arrow,
.footer-nav-card:focus-visible .footer-nav-card__arrow {
  transform: translateX(0.35rem);
}

.footer-nav-card__label {
  font-size: clamp(2.4rem, 2.2vw, 3.2rem);
  font-weight: 440;
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.footer-nav-card__sub {
  font-size: 1.25rem;
  opacity: 0.68;
}

.footer-pill--accent {
  border-color: transparent;
}

.footer-pill__dot {
  background-color: var(--c-ink);
  border-radius: 50%;
  height: 0.6rem;
  transition: background-color 0.4s var(--ease-expo-out);
  width: 0.6rem;
}

.footer-pill--accent:hover .footer-pill__dot {
  background-color: var(--c-signal);
}

.footer-pill__icon {
  color: var(--f-muted);
  height: 1.8rem;
  transition: color 0.3s ease;
  width: 1.8rem;
}

.footer-pill__arrow {
  color: var(--c-ink);
  height: 1.3rem;
  transition: transform 0.3s ease, color 0.3s ease;
  width: 1.5rem;
}

.footer-pill--primary:hover .footer-pill__icon,
.footer-pill--accent:hover .footer-pill__arrow {
  color: var(--c-signal);
}

.footer-pill--accent:hover .footer-pill__arrow {
  transform: translateX(0.3rem);
}

/* Small uppercase labels, like the header nav. */
.footer-pill--secondary {
  align-items: center;
  color: var(--f-muted);
  display: inline-flex;
  font-size: clamp(1.1rem, 0.75vw, 1.3rem);
  font-weight: 440;
  letter-spacing: 0.04em;
  padding: 0.85rem 1.6rem;
  text-transform: uppercase;
}

@media (max-width: 767px) {
  .footer-pill--primary {
    font-size: 1.5rem;
    padding: 1rem 1.7rem;
  }

  .footer-pill--secondary {
    font-size: 1.1rem;
    padding: 0.65rem 1.25rem;
  }
}

/* Bottom Bar */
.footer-bottom {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  justify-content: space-between;
  padding: 0 2rem 2.2rem;
  position: relative;
  width: 100%;
  z-index: 20;
}

@media (min-width: 768px) {
  .footer-bottom {
    flex-direction: row;
    padding: 0 4.4rem 2.8rem;
  }
}

.footer-bottom__copy {
  align-items: center;
  color: var(--f-muted);
  display: flex;
  font-size: clamp(1.1rem, 0.75vw, 1.3rem);
  font-weight: 440;
  gap: 0.7rem;
  letter-spacing: 0.04em;
  order: 2;
  text-transform: uppercase;
}

@media (min-width: 768px) {
  .footer-bottom__copy {
    order: 1;
  }
}

.footer-bottom__sep {
  opacity: 0.45;
}

.footer-bottom__link {
  color: inherit;
  text-decoration: none;
  transition: color 0.25s ease;
}

.footer-bottom__link:hover {
  color: var(--f-accent);
}

.footer-top-btn {
  align-items: center;
  color: var(--f-muted);
  display: inline-flex;
  height: 4.4rem;
  justify-content: center;
  order: 3;
  width: 4.4rem;
}

.footer-top-btn__icon {
  height: 1.8rem;
  transition: transform 0.3s ease;
  width: 1.8rem;
}

.footer-top-btn:hover .footer-top-btn__icon {
  transform: translateY(-0.3rem);
}

/* Wide screens: everything grows with the window, like the logo and header. */
@media (min-width: 1728px) {
  .footer-marquee {
    padding: 0.608vw 0;
  }

  .footer-marquee__track,
  .footer-pill--secondary,
  .footer-bottom__copy {
    font-size: 0.75vw;
  }

  .footer-marquee__group {
    gap: 1.62vw;
    padding: 0 0.81vw;
  }

  .footer-shell {
    padding-top: calc(3.5vw + 1.968vw);
  }

  .footer-center {
    margin-top: 2.604vw;
    max-width: 60.185vw;
    padding: 0 1.157vw;
  }

  .footer-heading {
    font-size: 9vw;
    margin-bottom: 2.546vw;
  }

  .footer-links {
    gap: 0.81vw;
  }

  .footer-links__row--primary {
    gap: 0.694vw;
  }

  .footer-links__row--secondary {
    gap: 0.521vw;
    margin-top: 0.231vw;
  }

  .footer-pill--primary {
    font-size: 1.157vw;
    gap: 0.521vw;
    padding: 0.694vw 1.273vw;
  }

  .footer-pill--secondary {
    padding: 0.492vw 0.926vw;
  }

  .footer-pill__dot {
    height: 0.347vw;
    width: 0.347vw;
  }

  .footer-pill__icon,
  .footer-top-btn__icon {
    height: 1.042vw;
    width: 1.042vw;
  }

  .footer-pill__arrow {
    height: 0.752vw;
    width: 0.868vw;
  }

  .footer-eyebrow {
    font-size: 0.666vw;
  }

  .footer-links__row--nav {
    gap: 0.694vw;
    grid-template-columns: repeat(3, 13.889vw);
    width: 100%;
  }

  .footer-nav-card {
    border-radius: 0.81vw;
    gap: 0.289vw;
    padding: 1.042vw 1.157vw;
  }

  .footer-nav-card__top {
    margin-bottom: 0.347vw;
  }

  .footer-nav-card__num {
    font-size: 0.694vw;
  }

  .footer-nav-card__arrow {
    height: 0.81vw;
    width: 0.926vw;
  }

  .footer-nav-card__label {
    font-size: 1.852vw;
  }

  .footer-nav-card__sub {
    font-size: 0.723vw;
  }

  .footer-bottom {
    padding: 0 2.546vw 1.62vw;
  }

  .footer-top-btn {
    height: 2.546vw;
    width: 2.546vw;
  }
}

/* "Where Next" on phones: sized so the title, three cards and credits all fit
   the sheet with air between them. */
@media (max-width: 767px) {
  .footer-eyebrow {
    font-size: 1.1rem;
    letter-spacing: 0.16em;
    margin-bottom: 1.2rem;
  }

  .footer-eyebrow + .footer-heading {
    font-size: 4.4rem;
    line-height: 1;
    margin-bottom: 2rem;
  }

  .footer-links__row--nav {
    gap: 0.8rem;
  }

  .footer-nav-card {
    border-radius: 1.2rem;
    gap: 0.3rem;
    padding: 1.2rem 1.6rem 1.3rem;
  }

  .footer-nav-card__top {
    margin-bottom: 0.2rem;
  }

  .footer-nav-card__num {
    font-size: 1.1rem;
  }

  .footer-nav-card__arrow {
    height: 1.2rem;
    width: 1.4rem;
  }

  .footer-nav-card__label {
    font-size: 2rem;
    font-weight: 600;
  }

  .footer-nav-card__sub {
    font-size: 1.3rem;
    line-height: 1.3;
  }
}
</style>
