<script setup lang="ts">
import type gsapType from 'gsap'

interface NewsPost {
  id: string
  slotId: string
  category: string
  date: string
  title: string
  excerpt: string
  to: string
}

const posts: NewsPost[] = [
  {
    id: 'news-01',
    slotId: 'IMG-NEWS-01',
    category: 'STUDIO NEWS',
    date: 'DEC 2026',
    title: 'THE BORED LAB LAUNCHES AI BRAND FILM SLATE',
    excerpt: 'Demo editorial summary exploring how our studio blends directed motion craft with generative production pipelines.',
    to: '/work',
  },
  {
    id: 'news-02',
    slotId: 'IMG-NEWS-02',
    category: 'STUDIO NEWS',
    date: 'NOV 2026',
    title: 'BEHIND THE SCENES: NEEMAN & ECLIPSE SOLAIRE',
    excerpt: 'Demo behind-the-scenes breakdown of lighting, pacing, and visual direction across our latest commercial releases.',
    to: '/work',
  },
]

const nuxtApp = useNuxtApp()
const { reducedMotion } = useReducedMotion()
const excerptRefs = ref<HTMLElement[]>([])

const onHoverIn = (idx: number) => {
  if (reducedMotion.value) return
  const el = excerptRefs.value[idx]
  const gsap = nuxtApp.$gsap as typeof gsapType | undefined
  if (!el || !gsap) return
  gsap.killTweensOf(el)
  gsap.fromTo(
    el,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'expoOut' },
  )
}

const onHoverOut = (idx: number) => {
  if (reducedMotion.value) return
  const el = excerptRefs.value[idx]
  const gsap = nuxtApp.$gsap as typeof gsapType | undefined
  if (!el || !gsap) return
  gsap.killTweensOf(el)
  gsap.to(el, { opacity: 0, duration: 0.5, ease: 'expoOut' })
}
</script>

<template>
  <section class="home-featured-news">
    <div class="home-featured-news__header gutters">
      <p class="section-title p7 ttu fw440">/ FROM THE LAB</p>
      <h2 class="h1 letter-N">News</h2>
    </div>

    <div class="gutters">
      <div class="home-featured-news__cta">
        <ArrowLink to="/work" label="See All" count="04" />
      </div>

      <ul class="news-list">
        <li v-for="(post, idx) in posts" :key="post.id" class="news-item">
          <NuxtLink
            :to="post.to"
            class="news-item__link"
            @mouseenter="onHoverIn(idx)"
            @mouseleave="onHoverOut(idx)"
          >
            <figure class="news-item__fig bg-loading">
              <MediaSlot :slot-id="post.slotId" :is-fit="false" />
            </figure>

            <div class="news-item__subtitle p7 ttu fw440 slash-light">
              <span><em>/</em> {{ post.category }} <em>/</em> {{ post.date }}</span>
            </div>

            <h3 class="news-item__title h5 ttu">
              {{ post.title }}
            </h3>

            <p
              :ref="(el) => { if (el) excerptRefs[idx] = el as HTMLElement }"
              class="news-item__excerpt p6"
            >
              {{ post.excerpt }}
            </p>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.home-featured-news {
  background-color: transparent;
  padding-bottom: 17.8rem;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .home-featured-news {
    padding-bottom: 18.51852vw;
  }
}

.home-featured-news__header {
  margin-bottom: 4rem;
  padding-top: 0.8rem;
}

@media (min-width: 1024px) {
  .home-featured-news__header {
    margin-bottom: 18.51852vw;
    padding-top: 0.46296vw;
  }
}

.section-title {
  color: currentColor;
  display: flex;
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .section-title {
    padding-bottom: 0.92593vw;
  }
}

.home-featured-news__cta {
  display: flex;
  margin-bottom: 1.5rem;
}

@media (min-width: 1024px) {
  .home-featured-news__cta {
    margin-bottom: 1.04167vw;
  }
}

.news-list {
  display: flex;
  flex-direction: column;
  position: relative;
  row-gap: 12rem;
}

@media (min-width: 768px) {
  .news-list {
    column-gap: 0.8rem;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .news-list {
    column-gap: 0.46296vw;
    row-gap: 12.26852vw;
  }
}

.news-item__link {
  display: flex;
  flex-direction: column;
  row-gap: 0.5rem;
}

@media (min-width: 1024px) {
  .news-item__link {
    row-gap: 0.23148vw;
  }
}

.news-item__fig {
  aspect-ratio: 390 / 249;
  position: relative;
  width: 100%;
}

@media (min-width: 1024px) {
  .news-item__fig {
    aspect-ratio: 852 / 544;
  }
}

@media (max-width: 1023px) {
  .news-item__fig {
    margin-left: -0.8rem;
    margin-right: -0.8rem;
  }
}

.news-item__subtitle {
  display: flex;
}

.news-item__title {
  display: flex;
  padding: 1rem 0;
}

@media (min-width: 1024px) {
  .news-item__title {
    max-width: 80%;
    padding: 0.46296vw 0;
  }
}

.news-item__excerpt {
  max-width: 33rem;
  pointer-events: none;
}

@media (min-width: 1024px) {
  .news-item__excerpt {
    max-width: 31.25vw;
  }
}

@media (hover: hover) {
  .news-item__excerpt {
    opacity: 0;
  }
}
</style>
