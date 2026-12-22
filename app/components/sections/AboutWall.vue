<script setup lang="ts">
import { PROJECTS } from '~/data/projects'

/** Two strips of finished frames that pass each other as you scroll. */
interface Still {
  src: string
  slug: string
  /** Frame width divided by its height */
  ratio: number
}

const WIDE = 16 / 9
const TALL = 9 / 16
const A = '/media/about'
const strips: Still[][] = [
  [
    { src: `${A}/sealink.jpg`, slug: 'eclipse-solaire', ratio: WIDE },
    { src: '/media/work/neeman/frames/leap.jpg', slug: 'neeman', ratio: WIDE },
    { src: `${A}/cricket.jpg`, slug: 'sportzfirst', ratio: TALL },
    { src: `${A}/aisle.jpg`, slug: 'the-funeral', ratio: WIDE },
    { src: '/media/work/upstox/frames/us-20.jpg', slug: 'upstox', ratio: WIDE },
    { src: `${A}/tiger.jpg`, slug: 'vu-glow', ratio: WIDE },
  ],
  [
    { src: '/media/work/upstox/frames/us-05.jpg', slug: 'upstox', ratio: WIDE },
    { src: `${A}/splash.jpg`, slug: 'pureit', ratio: WIDE },
    { src: `${A}/cat.jpg`, slug: 'eclipse-solaire', ratio: WIDE },
    { src: `${A}/dial.jpg`, slug: 'diverter', ratio: 3 / 4 },
    { src: `${A}/vessel.jpg`, slug: 'gufic', ratio: WIDE },
    { src: '/media/work/neeman/frames/ground-mud.jpg', slug: 'neeman', ratio: WIDE },
  ],
]

const titleOf = (slug: string) => PROJECTS.find((p) => p.slug === slug)?.title ?? ''

const rootRef = ref<HTMLElement | null>(null)
const stripRefs = ref<HTMLElement[]>([])
const { setTheme } = useHeaderTheme()

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    if (!rootRef.value) return
    stripRefs.value.forEach((strip, i) => {
      const travel = () => -(strip.scrollWidth - window.innerWidth)
      gsap.fromTo(
        strip,
        { x: () => (i ? travel() : 0) },
        {
          x: () => (i ? 0 : travel()),
          ease: 'none',
          scrollTrigger: { trigger: rootRef.value, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
        },
      )
    })
    ScrollTrigger.create({
      trigger: rootRef.value,
      start: 'top top+=40',
      end: 'bottom top+=40',
      onToggle: (self) => setTheme(self.isActive ? 'light' : 'dark'),
    })
  },
  { scope: rootRef },
)
</script>

<template>
  <section ref="rootRef" class="wall">
    <h2 class="wall__title gutters">
      Shoes, sunscreen, <span class="wall__line">one dead spreadsheet.</span>
    </h2>
    <div
      v-for="(strip, i) in strips"
      :key="i"
      :ref="(el) => { if (el) stripRefs[i] = el as HTMLElement }"
      class="wall__strip"
    >
      <NuxtLink
        v-for="still in strip"
        :key="still.src"
        :to="`/work/${still.slug}`"
        class="wall__still"
        :style="{ aspectRatio: still.ratio }"
      >
        <img :src="still.src" :alt="`Frame from ${titleOf(still.slug)}`" decoding="async" fetchpriority="low">
        <span class="wall__name" aria-hidden="true">{{ titleOf(still.slug) }}</span>
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.wall {
  background-color: var(--c-ink);
  color: var(--c-paper);
  overflow: hidden;
  padding-bottom: 8rem;
  padding-top: 9rem;
  position: relative;
}

.wall__title {
  font-size: 4.8rem;
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 0.95;
  padding-bottom: 4.8rem;
}

.wall__line {
  display: inline-block;
}

.wall__strip {
  display: flex;
  gap: 0.8rem;
  height: 20rem;
  width: max-content;
}

.wall__strip + .wall__strip {
  margin-top: 0.8rem;
}

.wall__still {
  display: block;
  flex: none;
  height: 100%;
  overflow: hidden;
  position: relative;
}

.wall__still img {
  height: 100%;
  object-fit: cover;
  transition: transform 0.9s var(--ease-expo-out);
  width: 100%;
}

.wall__name {
  bottom: 1rem;
  font-size: 1.6rem;
  font-weight: 500;
  left: 1.2rem;
  letter-spacing: -0.02em;
  position: absolute;
  text-shadow: 0 1px 14px rgba(0, 0, 0, 0.7);
}

.wall__still:focus-visible {
  outline: 2px solid var(--c-signal);
  outline-offset: -2px;
}

@media (hover: hover) {
  .wall__name {
    opacity: 0;
    transform: translateY(0.6rem);
    transition: opacity 0.25s ease, transform 0.5s var(--ease-expo-out);
  }

  .wall__still:hover .wall__name,
  .wall__still:focus-visible .wall__name {
    opacity: 1;
    transform: none;
  }

  .wall__still:hover img {
    transform: scale(1.04);
  }
}

@media (min-width: 1024px) {
  .wall {
    padding-bottom: 8vw;
    padding-top: 8vw;
  }

  .wall__title {
    font-size: 8.4vw;
    line-height: 0.88;
    max-width: 88vw;
    padding-bottom: 5vw;
  }

  .wall__strip {
    gap: 0.6vw;
    height: 24vw;
  }

  .wall__strip + .wall__strip {
    margin-top: 0.6vw;
  }

  .wall__name {
    bottom: 1vw;
    font-size: 1.6vw;
    left: 1.2vw;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wall__strip {
    max-width: 100%;
    overflow-x: auto;
  }

  .wall__still img,
  .wall__name {
    transition: none;
  }
}
</style>
