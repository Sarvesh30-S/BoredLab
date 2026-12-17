<script setup lang="ts">
const route = useRoute()
const { isDone, isHeroVisible } = usePreloader()
const { theme } = useHeaderTheme()
const { scrollTo } = useLenis()
const bookIntroPlayed = useState<boolean>('boredlab-book-intro-played', () => false)

const isHome = computed(() => route.path === '/')
const isMobileNavOpen = ref(false)

const onHomeClick = (e: MouseEvent) => {
  isMobileNavOpen.value = false
  bookIntroPlayed.value = true
  if (route.path === '/') {
    e.preventDefault()
    scrollTo(0, { duration: 0.9, force: true })
  }
}

const onNavClick = (to: string, e: MouseEvent) => {
  isMobileNavOpen.value = false
  if (to === '/') {
    bookIntroPlayed.value = true
    if (route.path === '/') {
      e.preventDefault()
      scrollTo(0, { duration: 0.9, force: true })
    }
  } else if (to === '/contact' && route.path === '/contact') {
    e.preventDefault()
    scrollTo(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), { duration: 1.2, force: true })
  }
}

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Our Work', to: '/work' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const toggleMobileNav = () => {
  isMobileNavOpen.value = !isMobileNavOpen.value
}

// Never leave the full-screen phone menu open behind a new page, and let
// Escape (hardware keyboards, accessibility tools) dismiss it.
watch(() => route.path, () => {
  isMobileNavOpen.value = false
})

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') isMobileNavOpen.value = false
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header
    class="header grid p7 ttu fw440"
    :class="{
      'header--visible': isHeroVisible || !isHome,
      'header--preloader': !isDone,
      'header--preloader-done': isDone,
      'header--home': isHome,
      'header--light': theme === 'light',
      'header--dark': theme === 'dark',
      'header--nav-open': isMobileNavOpen,
    }"
  >
    <div class="header-logo">
      <NuxtLink to="/" class="header-logo__link" aria-label="The Bored Monkey — Home" @click="onHomeClick($event)">
        <!-- Cream logo over dark sections, black logo over light ones. -->
        <img
          src="/media/brand/tbm-logo-paper.webp"
          alt="The Bored Monkey — Creations & Connections"
          class="header-logo__img header-logo__img--paper"
          width="480"
          height="84"
          decoding="async"
        />
        <img
          src="/media/brand/tbm-logo-ink.webp"
          alt=""
          aria-hidden="true"
          class="header-logo__img header-logo__img--ink"
          width="480"
          height="84"
          loading="lazy"
          decoding="async"
        />
      </NuxtLink>
    </div>

    <button
      type="button"
      class="nav-toggle"
      :class="{ 'nav-toggle--open': isMobileNavOpen }"
      :aria-expanded="isMobileNavOpen"
      :aria-label="isMobileNavOpen ? 'Close navigation' : 'Open navigation'"
      @click="toggleMobileNav"
    >
      <svg class="nav-toggle__svg--burger" viewBox="0 0 52 14" fill="currentColor" aria-hidden="true">
        <rect class="nav-toggle__bar nav-toggle__bar--top" x="0" y="2" width="52" height="2" />
        <rect class="nav-toggle__bar nav-toggle__bar--bottom" x="0" y="10" width="52" height="2" />
      </svg>
    </button>

    <nav class="nav" :class="{ 'nav--open': isMobileNavOpen }" aria-label="Primary navigation">
      <div class="nav__wrapper">
        <ul class="nav__list">
          <li
            v-for="item in navItems"
            :key="item.to"
            class="nav-item p4"
          >
            <NuxtLink
              :to="item.to"
              class="link link--has-dot nav-item__link"
              @click="onNavClick(item.to, $event)"
            >
              <span class="dot dot--8 dot--red dot--filled" aria-hidden="true" />
              <span class="link__label" :data-label="item.label">
                <span class="link__text">{{ item.label }}</span>
              </span>
            </NuxtLink>
            <i class="nav-item__slash" aria-hidden="true">/</i>
          </li>
        </ul>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.header {
  left: 0;
  opacity: 0;
  position: fixed;
  right: 0;
  top: 0.8rem;
  transition: color 0.6s var(--ease-expo-out), opacity 0.4s var(--ease-expo-out);
  z-index: var(--z-header);
}

@media (min-width: 1024px) {
  .header {
    top: 0.46296vw;
  }
}

.header--visible {
  opacity: 1;
}

.header--preloader {
  pointer-events: none;
}

.header--preloader-done {
  pointer-events: unset;
}

.header--light {
  color: var(--c-paper);
}

.header--dark {
  color: var(--c-ink);
}

.header--dark .nav,
.header--dark .nav-item__link,
.header--dark .nav-item__slash {
  color: var(--c-ink);
}

.header--nav-open {
  color: var(--c-paper);
}

.header-logo {
  align-items: center;
  color: currentColor;
  column-gap: 0.8rem;
  display: flex;
  grid-column: 1 / span 4;
  position: relative;
  z-index: var(--z-header);
}

@media (min-width: 1024px) {
  .header-logo {
    column-gap: 0.46296vw;
    grid-column-end: span 2;
  }
}

.header-logo__link {
  color: currentColor;
  display: block;
  height: 3rem;
  position: relative;
  width: 17.1rem; /* logo is 1299 × 228 */
}

@media (min-width: 1024px) {
  .header-logo__link {
    height: 2.2vw;
    width: 12.53vw;
  }
}

.header-logo__img {
  display: block;
  height: 100%;
  inset: 0;
  object-fit: contain;
  position: absolute;
  transition: opacity 0.6s var(--ease-expo-out);
  width: 100%;
}

.header-logo__img--ink {
  opacity: 0;
}

.header--dark:not(.header--nav-open) .header-logo__img--paper {
  opacity: 0;
}

.header--dark:not(.header--nav-open) .header-logo__img--ink {
  opacity: 1;
}

.header--nav-open .header-logo__img--paper {
  filter: brightness(0);
}

.dot {
  display: flex;
  position: relative;
}

.dot--border {
  border: 0.1rem solid;
  border-radius: 50%;
}

.dot--8 {
  height: 0.8rem;
  width: 0.8rem;
}

@media (min-width: 1024px) {
  .dot--8 {
    height: 0.46296vw;
    width: 0.46296vw;
  }
}

.dot--red {
  color: var(--c-signal);
}

.dot::before {
  background-color: currentColor;
  border-radius: 50%;
  content: '';
  inset: 0;
  opacity: 0;
  position: absolute;
}

.dot--filled::before {
  opacity: 1;
}

.nav-toggle {
  border: 0;
  color: currentColor;
  cursor: pointer;
  display: flex;
  line-height: 0;
  padding: 0;
  position: absolute;
  right: 0.8rem;
  top: 0;
  transition: color 0.3s ease;
  z-index: var(--z-header);
}

/* Invisible hit area: the drawn icon is 52x14, a thumb needs ~44px */
.nav-toggle::before {
  content: '';
  inset: -1.6rem -0.8rem;
  position: absolute;
}

@media (hover: hover) {
  .nav-toggle:not(.nav-toggle--open):hover {
    color: var(--c-signal);
  }
}

.nav-toggle__bar {
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 0.35s var(--ease-expo-out);
}

.nav-toggle--open .nav-toggle__bar--top {
  transform: translateY(4px) rotate(12deg);
}

.nav-toggle--open .nav-toggle__bar--bottom {
  transform: translateY(-4px) rotate(-12deg);
}

@media (min-width: 1024px) {
  .nav-toggle {
    right: 1.2vw;
    top: 0.4vw;
  }

  .nav-toggle__svg--burger {
    height: clamp(1.8rem, 1.25vw, 2.4rem);
    width: clamp(6.6rem, 4.6vw, 8.8rem);
  }
}

.nav-toggle__svg--burger {
  height: 1.4rem;
  width: 5.2rem;
}

.nav {
  background-color: var(--c-canvas);
  color: var(--c-paper);
  inset: 0;
  pointer-events: none;
  position: fixed;
  transform: translate(20%, -110%) rotate(8deg);
  transition: transform 0.8s var(--ease-in-out-hard);
  z-index: var(--z-nav);
}

.nav--open {
  pointer-events: all;
  transform: translate(0) rotate(0);
  transition-timing-function: var(--ease-quart-out);
}

.nav__wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
  transform: translate(30%, -80%) rotate(14deg);
  transition: transform 0.8s var(--ease-in-out-hard);
}

.nav__wrapper::before {
  background-color: var(--c-signal);
  content: '';
  inset: 0;
  position: absolute;
}

.nav--open .nav__wrapper {
  transform: translate(0) rotate(0);
  transition-delay: 0.1s;
  transition-timing-function: var(--ease-quart-out);
}

.nav__list {
  display: flex;
  flex-direction: column;
  padding: 7rem 0.8rem;
  position: relative;
  row-gap: 0.4rem;
  z-index: 1;
}

@media (min-width: 1024px) {
  .nav__list {
    padding: 7.5vw 1.8vw;
    row-gap: 1.1vw;
  }
}

.nav-item {
  display: flex;
}

.nav-item__link {
  padding: 0.4rem 0;
  transition: transform 0.4s var(--ease-expo-out);
}

.nav-item__link:hover,
.nav-item__link:focus-visible {
  transform: translateX(1rem);
}

.nav-item__link:hover .dot,
.nav-item__link:focus-visible .dot {
  color: var(--c-ink);
  transform: scale(1);
}

.nav-item__link:hover .link__label::after,
.nav-item__link:focus-visible .link__label::after {
  color: var(--c-ink);
}

.nav-item.p4 {
  font-size: 4.6rem;
  font-weight: 470;
  letter-spacing: -0.03em;
  line-height: 0.8;
}

@media (min-width: 1024px) {
  .nav-item.p4 {
    font-size: clamp(4.8rem, 6.2vw, 9.6rem);
  }
}

.nav-item__slash {
  display: none;
}

.link {
  color: currentColor;
  cursor: pointer;
  display: flex;
  position: relative;
}

.link--has-dot {
  align-items: center;
  column-gap: 0.8rem;
}

.link .dot {
  transform: scale(0);
  transition: transform 0.4s var(--ease-expo-out), color 0.6s var(--ease-expo-out);
}

.link__label {
  display: inline-block;
  overflow: hidden;
  position: relative;
}

.link__text {
  display: inline-block;
  transition: transform 0.45s var(--ease-expo-out);
}

.link__label::after {
  content: attr(data-label);
  left: 0;
  position: absolute;
  top: 0;
  transform: translateY(108%);
  transition: transform 0.45s var(--ease-expo-out), color 0.3s ease;
  white-space: nowrap;
}

.link:hover .link__text,
.link:focus-visible .link__text {
  transform: translateY(-108%);
}

.link:hover .link__label::after,
.link:focus-visible .link__label::after {
  transform: translateY(0);
}

.link:hover .dot,
.link:focus-visible .dot,
.link.router-link-active .dot,
.link.router-link-exact-active .dot {
  color: var(--c-ink);
  transform: scale(1);
}
</style>
