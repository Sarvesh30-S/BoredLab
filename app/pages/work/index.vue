<script setup lang="ts">
import { PROJECTS } from '~/data/projects'
import { filmOrientation, findFilm } from '~/data/work-films'

useHead({ title: 'Our Work | The Bored Lab' })

const { setTheme } = useHeaderTheme()
const { scrollTo } = useLenis()

onMounted(() => setTheme('dark'))

// Reference grid rhythm (9-col desktop grid): a 4:3 item next to a 16:9 item,
// then a full-width item, then rows of three. Repeats for longer lists.
// Landscape films follow the rhythm; portrait films (9:16, 3:4 reels) take a
// narrow 2-col slot at their true ratio so they are never cropped to landscape.
const SPAN_PATTERN = [5, 4, 9, 3, 3, 3] as const

const items = computed(() => {
  let landscapeIdx = 0
  return PROJECTS.map((project, idx) => {
    const film = findFilm(project.films[0]!)
    const portrait = !!film && filmOrientation(film) === 'portrait'
    const span = portrait ? 2 : SPAN_PATTERN[landscapeIdx++ % SPAN_PATTERN.length]!
    return {
      project,
      span,
      portrait,
      ratio: film ? `${film.width} / ${film.height}` : undefined,
      index: String(idx + 1).padStart(2, '0'),
    }
  })
})
const total = String(PROJECTS.length).padStart(2, '0')

const onBackToTop = () => scrollTo(0, { duration: 1.2 })
</script>

<template>
  <main class="route-work">
    <section class="work">
      <h1 class="work__title h1 fw470">
        All<small class="work__count p3">[{{ total }}]</small>
      </h1>

      <ul class="work-grid grid">
        <li
          v-for="item in items"
          :key="item.project.slug"
          class="work-grid-item"
          :class="[`work-grid-item--col-${item.span}`, { 'work-grid-item--portrait': item.portrait }]"
        >
          <NuxtLink
            :to="`/work/${item.project.slug}`"
            class="work-grid-item__link"
            data-cursor="View case study"
          >
            <div class="work-item-meta-top p6 slash-light">
              <span>{{ item.project.category }}</span>
              <em>/</em>
              <span>{{ item.project.year }}</span>
            </div>

            <figure
              class="work-grid-item__fig bg-loading"
              :style="item.portrait ? { aspectRatio: item.ratio } : undefined"
            >
              <MediaSlot
                :slot-id="item.project.videoSlotId"
                :autoplay-in-view="true"
                :loop="true"
                :muted="true"
              />
            </figure>

            <div class="work-item-meta-bot">
              <p class="work-item-meta-bot__title p1 ttu fw440">{{ item.project.title }}</p>
              <p class="work-item-meta-bot__excerpt p6">{{ item.project.intro }}</p>
              <span class="work-item-meta-bot__index p7 fw440">{{ item.index }}/{{ total }}</span>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <div class="work-back-to-top">
      <button type="button" class="button-pill p4 ttu" @click="onBackToTop">Top</button>
    </div>

    <SiteFooter />
  </main>
</template>

<style scoped>
.route-work {
  background-color: transparent;
  position: relative;
  z-index: 1;
}

.work {
  padding-bottom: 16rem;
}

@media (min-width: 1024px) {
  .work {
    padding-bottom: 18.51852vw;
  }
}

.work__title {
  display: inline-flex;
  padding: 4.4rem 0.8rem 0;
  position: relative;
}

@media (min-width: 1024px) {
  .work__title {
    padding: 2.63889vw 0.46296vw 0;
  }
}

.work__count {
  left: 100%;
  position: absolute;
  top: 4.4rem;
}

@media (min-width: 1024px) {
  .work__count {
    top: 3.19444vw;
  }
}

.work-grid {
  padding-top: 12rem;
  row-gap: 12rem;
}

@media (min-width: 1024px) {
  .work-grid {
    padding-top: 17.77778vw;
    row-gap: 18.51852vw;
  }
}

.work-grid-item {
  grid-column: 1 / -1;
  position: relative;
}

.work-grid-item__fig {
  aspect-ratio: 16 / 9;
  position: relative;
  width: 100%;
}

/* Portrait reels: 3 of 5 mobile columns instead of a full-width tall card */
.work-grid-item--portrait {
  grid-column: span 3;
}

@media (min-width: 1024px) {
  .work-grid-item--col-2 {
    grid-column: span 2;
  }

  .work-grid-item--col-3 {
    grid-column: span 3;
  }

  .work-grid-item--col-4 {
    grid-column: span 4;
  }

  .work-grid-item--col-5 {
    grid-column: span 5;
  }

  .work-grid-item--col-9 {
    grid-column: span 9;
  }

  .work-grid-item--col-3 .work-grid-item__fig {
    aspect-ratio: 565 / 317;
  }

  .work-grid-item--col-4 .work-grid-item__fig {
    aspect-ratio: 756 / 425;
  }

  .work-grid-item--col-5 .work-grid-item__fig {
    aspect-ratio: 948 / 711;
  }

  .work-grid-item--col-9 .work-grid-item__fig {
    aspect-ratio: 1712 / 964;
  }
}

.work-grid-item__link {
  display: block;
  position: relative;
}

.work-item-meta-top {
  bottom: 100%;
  column-gap: 0.4em;
  display: flex;
  left: 0;
  padding-bottom: 0.4rem;
  position: absolute;
}

@media (min-width: 1024px) {
  .work-item-meta-top {
    padding-bottom: 0.23148vw;
  }
}

.work-item-meta-bot {
  display: flex;
  flex-direction: column;
  padding-top: 0.4rem;
  position: absolute;
  top: 100%;
  width: 100%;
}

@media (min-width: 1024px) {
  .work-item-meta-bot {
    padding-top: 0.23148vw;
  }
}

.work-item-meta-bot__title {
  padding-right: 6rem;
}

.work-item-meta-bot__excerpt {
  max-width: 33rem;
}

@media (min-width: 1024px) {
  .work-item-meta-bot__excerpt {
    max-width: 28.125vw;
  }
}

@media (hover: hover) {
  .work-item-meta-bot__excerpt {
    opacity: 0;
    transform: translateY(1rem);
  }

  .work-grid-item__link:hover .work-item-meta-bot__excerpt {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .work-item-meta-bot__excerpt {
    transition: opacity 0.5s var(--ease-expo-out), transform 0.8s var(--ease-expo-out);
  }
}

.work-item-meta-bot__index {
  border: 0.1rem solid currentColor;
  border-radius: 2rem;
  padding: 0 0.4rem;
  position: absolute;
  right: 0;
  top: 0.6rem;
}

@media (min-width: 1024px) {
  .work-item-meta-bot__index {
    top: 0.46296vw;
  }
}

.work-back-to-top {
  bottom: 0.8rem;
  display: none;
  left: 0.8rem;
  position: fixed;
  z-index: var(--z-header);
}

@media (min-width: 1024px) {
  .work-back-to-top {
    bottom: 0.46296vw;
    display: flex;
    left: 0.46296vw;
  }
}

.button-pill {
  background-color: var(--c-ink);
  border-radius: 3rem;
  color: var(--c-paper);
  padding: 0.2em 0.6em;
}
</style>
