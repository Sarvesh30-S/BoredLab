<script setup lang="ts">
import { resolveComponent } from 'vue'

withDefaults(
  defineProps<{
    hasCta?: boolean
  }>(),
  {
    hasCta: true,
  },
)

const NuxtLinkComp = resolveComponent('NuxtLink')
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

const onBackToTop = () => {
  scrollTo(0, { duration: 1.2, force: true })
}

const onNavClick = (to: string, e: MouseEvent) => {
  if (to === '/' && route.path === '/') {
    e.preventDefault()
    scrollTo(0, { duration: 0.9, force: true })
  } else if (to === '/contact' && route.path === '/contact') {
    e.preventDefault()
    scrollTo(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), { duration: 1.2, force: true })
  }
}

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    if (!wrapperRef.value) return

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

    ScrollTrigger.create({
      trigger: wrapperRef.value,
      start: 'top 15%',
      end: 'bottom bottom',
      onEnter: () => setTheme('light'),
      onEnterBack: () => setTheme('light'),
      onLeaveBack: () => setTheme('dark'),
    })
  },
  { scope: wrapperRef },
)
</script>

<template>
  <div ref="wrapperRef" class="footer-curtain">
    <footer class="cinematic-footer">
      <!-- Ambient Aurora Glow & Grid Background -->
      <div class="footer-aurora" aria-hidden="true" />
      <div class="footer-bg-grid" aria-hidden="true" />

      <!-- Giant Parallax Watermark -->
      <div ref="giantTextRef" class="footer-giant-bg-text" aria-hidden="true">
        BOREDLAB
      </div>

      <!-- 1. Diagonal Sleek Marquee -->
      <div class="footer-marquee" aria-hidden="true">
        <div class="footer-marquee__track">
          <div v-for="copy in 2" :key="copy" class="footer-marquee__group">
            <template v-for="(item, idx) in marqueeItems" :key="`${copy}-${idx}`">
              <span class="footer-marquee__text">{{ item }}</span>
              <span class="footer-marquee__star" :class="{ 'footer-marquee__star--soft': idx % 2 === 1 }">✦</span>
            </template>
          </div>
        </div>
      </div>

      <!-- 2. Main Center Content -->
      <div class="footer-center">
        <h2 ref="headingRef" class="footer-heading footer-text-glow">
          Let’s Talk
        </h2>

        <div ref="linksRef" class="footer-links">
          <!-- Primary Contact Pills -->
          <div class="footer-links__row footer-links__row--primary">
            <MagneticButton
              as="a"
              href="mailto:monu@theboredmonkey.com"
              class="footer-glass-pill footer-pill--primary"
            >
              <svg class="footer-pill__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <span>monu@theboredmonkey.com</span>
            </MagneticButton>

            <MagneticButton
              as="a"
              href="tel:+919004254057"
              class="footer-glass-pill footer-pill--primary"
            >
              <svg class="footer-pill__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>+91 9004254057</span>
            </MagneticButton>

            <MagneticButton
              v-if="hasCta"
              :as="NuxtLinkComp"
              to="/contact"
              class="footer-glass-pill footer-pill--primary footer-pill--accent"
            >
              <span class="footer-pill__dot" aria-hidden="true" />
              <span>Start a Project</span>
              <svg class="footer-pill__arrow" viewBox="0 0 22 19" fill="currentColor" aria-hidden="true">
                <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
              </svg>
            </MagneticButton>
          </div>

          <!-- Secondary Navigation & Social Pills -->
          <div class="footer-links__row footer-links__row--secondary">
            <MagneticButton
              v-for="item in navLinks"
              :key="item.to"
              :as="NuxtLinkComp"
              :to="item.to"
              class="footer-glass-pill footer-pill--secondary"
              @click="onNavClick(item.to, $event)"
            >
              {{ item.label }}
            </MagneticButton>

            <MagneticButton
              v-for="s in socialLinks"
              :key="s.label"
              as="a"
              :href="s.href"
              class="footer-glass-pill footer-pill--secondary"
            >
              {{ s.label }}
            </MagneticButton>
          </div>
        </div>
      </div>

      <!-- 3. Bottom Bar / Credits -->
      <div class="footer-bottom">
        <div class="footer-bottom__copy">
          <span>THE BORED LAB &copy; {{ year }}</span>
          <span class="footer-bottom__sep" aria-hidden="true">/</span>
          <NuxtLink to="/contact" class="footer-bottom__link">Privacy</NuxtLink>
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
</template>

<style scoped>
.footer-curtain {
  clip-path: polygon(0% 0, 100% 0%, 100% 100%, 0 100%);
  height: 100vh;
  height: 100svh;
  position: relative;
  width: 100%;
  z-index: 4;
}

.cinematic-footer {
  --f-bg: #070709;
  --f-fg: #f4f1ea;
  --f-muted: rgba(244, 241, 234, 0.58);
  --f-accent: var(--c-signal, #fec52d);
  --pill-bg-1: rgba(244, 241, 234, 0.045);
  --pill-bg-2: rgba(244, 241, 234, 0.015);
  --pill-border: rgba(244, 241, 234, 0.12);
  --pill-highlight: rgba(244, 241, 234, 0.14);
  --pill-shadow: rgba(0, 0, 0, 0.55);
  --pill-bg-1-hover: rgba(244, 241, 234, 0.1);
  --pill-bg-2-hover: rgba(244, 241, 234, 0.03);
  --pill-border-hover: rgba(254, 197, 45, 0.45);
  --pill-highlight-hover: rgba(244, 241, 234, 0.24);
  --pill-shadow-hover: rgba(0, 0, 0, 0.78);

  background-color: var(--f-bg);
  bottom: 0;
  color: var(--f-fg);
  display: flex;
  flex-direction: column;
  font-family: var(--font-sans);
  height: 100vh;
  height: 100svh;
  justify-content: space-between;
  left: 0;
  overflow: hidden;
  position: fixed;
  width: 100%;
  -webkit-font-smoothing: antialiased;
}

.cinematic-footer ::selection {
  background-color: var(--f-accent);
  color: #0b0b0b;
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
    transform: translateX(-50%);
  }
}

.footer-aurora {
  animation: footer-breathe 8s ease-in-out infinite alternate;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(254, 197, 45, 0.16) 0%,
    rgba(244, 241, 234, 0.06) 42%,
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

.footer-bg-grid {
  background-image:
    linear-gradient(to right, rgba(244, 241, 234, 0.035) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(244, 241, 234, 0.035) 1px, transparent 1px);
  background-size: 60px 60px;
  inset: 0;
  mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent);
  pointer-events: none;
  position: absolute;
  z-index: 0;
}

/* Giant Background Text */
.footer-giant-bg-text {
  background: linear-gradient(180deg, rgba(244, 241, 234, 0.09) 0%, transparent 62%);
  -webkit-background-clip: text;
  background-clip: text;
  bottom: -4vh;
  color: transparent;
  font-size: 20vw;
  font-weight: 900;
  left: 50%;
  letter-spacing: -0.055em;
  line-height: 0.78;
  pointer-events: none;
  position: absolute;
  transform: translateX(-50%);
  user-select: none;
  -webkit-text-stroke: 1px rgba(244, 241, 234, 0.06);
  white-space: nowrap;
  z-index: 0;
}

/* Diagonal Marquee */
.footer-marquee {
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background: rgba(7, 7, 9, 0.65);
  border-bottom: 1px solid rgba(244, 241, 234, 0.1);
  border-top: 1px solid rgba(244, 241, 234, 0.1);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
  left: 0;
  overflow: hidden;
  padding: 1.1rem 0;
  position: absolute;
  top: 3rem;
  transform: rotate(-2deg) scale(1.06);
  width: 100%;
  z-index: 10;
}

@media (max-width: 767px) {
  .footer-marquee {
    padding: 0.75rem 0;
    top: 2.2rem;
  }
}

.footer-marquee__track {
  animation: footer-scroll-marquee 40s linear infinite;
  color: var(--f-muted);
  display: flex;
  font-size: clamp(1rem, 1.1vw, 1.25rem);
  font-weight: 700;
  letter-spacing: 0.28em;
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
  color: var(--f-accent);
  opacity: 0.85;
}

.footer-marquee__star--soft {
  color: var(--f-fg);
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
  font-size: clamp(4.2rem, 8.2vw, 9.6rem);
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 0.95;
  margin-bottom: clamp(2.2rem, 3.6vw, 4.4rem);
  text-align: center;
}

.footer-text-glow {
  background: linear-gradient(180deg, #f4f1ea 0%, rgba(244, 241, 234, 0.42) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  filter: drop-shadow(0 0 24px rgba(244, 241, 234, 0.14));
  -webkit-text-fill-color: transparent;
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
.footer-glass-pill {
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  background: linear-gradient(145deg, var(--pill-bg-1) 0%, var(--pill-bg-2) 100%);
  border: 1px solid var(--pill-border);
  border-radius: 9999px;
  box-shadow:
    0 10px 30px -10px var(--pill-shadow),
    inset 0 1px 1px var(--pill-highlight),
    inset 0 -1px 2px rgba(0, 0, 0, 0.75);
  color: var(--f-fg);
  text-decoration: none;
  transition:
    background 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.footer-glass-pill:hover {
  background: linear-gradient(145deg, var(--pill-bg-1-hover) 0%, var(--pill-bg-2-hover) 100%);
  border-color: var(--pill-border-hover);
  box-shadow:
    0 20px 40px -10px var(--pill-shadow-hover),
    inset 0 1px 1px var(--pill-highlight-hover);
  color: #ffffff;
}

.footer-pill--primary {
  align-items: center;
  display: inline-flex;
  font-size: clamp(1.25rem, 1.15vw, 1.5rem);
  font-weight: 700;
  gap: 0.9rem;
  padding: 1.3rem 2.4rem;
}

.footer-pill--accent {
  border-color: rgba(254, 197, 45, 0.4);
}

.footer-pill__dot {
  background-color: var(--f-accent);
  border-radius: 50%;
  box-shadow: 0 0 10px rgba(254, 197, 45, 0.8);
  height: 0.7rem;
  width: 0.7rem;
}

.footer-pill__icon {
  color: var(--f-muted);
  height: 1.8rem;
  transition: color 0.3s ease;
  width: 1.8rem;
}

.footer-pill__arrow {
  color: var(--f-accent);
  height: 1.3rem;
  transition: transform 0.3s ease;
  width: 1.5rem;
}

.footer-pill--primary:hover .footer-pill__icon {
  color: var(--f-accent);
}

.footer-pill--accent:hover .footer-pill__arrow {
  transform: translateX(0.3rem);
}

.footer-pill--secondary {
  align-items: center;
  color: var(--f-muted);
  display: inline-flex;
  font-size: clamp(1.1rem, 0.95vw, 1.3rem);
  font-weight: 500;
  padding: 0.85rem 1.8rem;
}

@media (max-width: 767px) {
  .footer-pill--primary {
    font-size: 1.25rem;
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
  font-size: 1.1rem;
  font-weight: 600;
  gap: 0.7rem;
  letter-spacing: 0.14em;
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
  background: linear-gradient(145deg, var(--pill-bg-1) 0%, var(--pill-bg-2) 100%);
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
</style>
