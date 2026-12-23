<script setup lang="ts">
import { FEATURED_PROJECTS } from '~/data/projects'

interface FeaturedProject {
  id: string
  title: string
  slug: string
  slotId: string
}

const projects: FeaturedProject[] = FEATURED_PROJECTS.map((p, idx) => ({
  id: String(idx + 1).padStart(2, '0'),
  title: p.title,
  slug: `/work/${p.slug}`,
  slotId: p.videoSlotId,
}))

const sectionRef = ref<HTMLElement | null>(null)
const scrollerRefs = ref<HTMLElement[]>([])
const wrapperRefs = ref<HTMLElement[]>([])
const figWrapperRefs = ref<HTMLElement[]>([])
const activeIndex = ref<number>(-1)

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    projects.forEach((_, idx) => {
      const triggerEl = scrollerRefs.value[idx]
      const wrapperEl = wrapperRefs.value[idx]
      const figWrapperEl = figWrapperRefs.value[idx]
      if (!triggerEl || !wrapperEl || !figWrapperEl) return

      const isLast = idx === projects.length - 1

      // Active state & video playback tracking
      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          activeIndex.value = idx
        },
        onEnterBack: () => {
          activeIndex.value = idx
        },
        onToggle: (self) => {
          if (self.isActive) activeIndex.value = idx
        },
        onRefresh: (self) => {
          if (self.isActive) activeIndex.value = idx
        },
        onLeave: () => {
          if (isLast) activeIndex.value = -1
        },
        onLeaveBack: () => {
          if (idx === 0) activeIndex.value = -1
        },
      })

      // Card entrance (15deg rotated cel entering from bottom-right).
      // Every card, including the first, uses the same range and offsets.
      const enterTl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
        },
      })

      enterTl
        .fromTo(
          wrapperEl,
          {
            yPercent: 110,
            xPercent: 15,
            rotate: 15,
            transformOrigin: 'top left',
          },
          {
            yPercent: 0,
            xPercent: 0,
            rotate: 0,
            force3D: true,
            ease: 'none',
          },
          0,
        )
        .fromTo(
          figWrapperEl,
          {
            yPercent: 130,
            xPercent: 20,
            rotate: 15,
          },
          {
            yPercent: 0,
            xPercent: 0,
            rotate: 0,
            force3D: true,
            ease: 'none',
          },
          0.06,
        )

      // Card exit: the title sheet tilts up-left and away while the video
      // only drifts slightly, so the next card stacks over it like a cel.
      const exitTl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top+=1',
          end: 'bottom top',
          scrub: true,
        },
      })

      exitTl.to(
        wrapperEl,
        {
          yPercent: isLast ? 50 : -80,
          xPercent: isLast ? -10 : -25,
          rotate: isLast ? -3 : -7,
          force3D: true,
          ease: 'none',
        },
        0,
      ).to(
        figWrapperEl,
        {
          yPercent: isLast ? 40 : -50,
          xPercent: isLast ? -2.5 : -5,
          rotate: isLast ? -2 : -5,
          force3D: true,
          ease: 'none',
        },
        0,
      )
    })

    ScrollTrigger.refresh()
  },
  { scope: sectionRef },
)
</script>

<template>
  <section ref="sectionRef" class="home-featured-work">
    <!-- Scroll spacers (3 x 100lvh) -->
    <div
      v-for="(item, idx) in projects"
      :key="`spacer-${item.id}`"
      :ref="(el) => { if (el) scrollerRefs[idx] = el as HTMLElement }"
      class="home-featured-work__scroller"
      aria-hidden="true"
    />

    <!-- Sticky 100lvh stage -->
    <div class="home-featured-work__wrapper">
      <div class="home-featured-work__sticky">
        <article
          v-for="(item, idx) in projects"
          :key="item.id"
          class="home-featured-work-asset"
          :class="{ 'home-featured-work-asset--active': activeIndex === idx }"
        >
          <div
            :ref="(el) => { if (el) wrapperRefs[idx] = el as HTMLElement }"
            class="home-featured-work-asset__wrapper"
          >
            <div class="home-featured-work-asset__title-wrapper gutters">
              <h2 class="home-featured-work-asset__title h2--s letter-N">
                {{ item.title }}
              </h2>
            </div>
            <FieldGuide />
          </div>

          <div
            :ref="(el) => { if (el) figWrapperRefs[idx] = el as HTMLElement }"
            class="home-featured-work-asset__fig-wrapper"
          >
            <NuxtLink
              :to="item.slug"
              class="home-featured-work-asset__fig-link"
              data-cursor="View project"
              :aria-label="`View case study ${item.title}`"
            >
              <figure class="home-featured-work-asset__fig bg-loading">
                <MediaSlot
                  :slot-id="item.slotId"
                  :autoplay="activeIndex === idx"
                  :autoplay-in-view="false"
                  :loop="true"
                  :muted="true"
                  :preview="true"
                />
              </figure>
            </NuxtLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The stage overlaps the links above it, so only the visible card and film of
   the active project take the pointer, never the empty stage around them. */
.home-featured-work {
  overflow: clip;
  pointer-events: none;
  position: relative;
  z-index: 3;
}

@media (min-width: 1024px) {
  .home-featured-work {
    overflow: visible;
  }
}

.home-featured-work__scroller {
  height: 100lvh;
  opacity: 0;
  pointer-events: none;
  position: relative;
  width: 3rem;
  z-index: 2;
}

.home-featured-work__wrapper {
  inset: 0;
  position: absolute;
}

.home-featured-work__sticky {
  height: 100lvh;
  overflow: hidden;
  position: sticky;
  top: 0;
}

.home-featured-work-asset {
  /* Phone and tablet: room for the logo and one title line, the video gets the rest */
  --card-top: 11.2rem;

  height: 100dvh;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 2;
}

.home-featured-work-asset--active > * {
  pointer-events: auto;
}

.home-featured-work-asset__wrapper {
  background-color: var(--c-veil);
  height: 100%;
  position: relative;
}

.home-featured-work-asset__title-wrapper {
  align-items: flex-end;
  display: flex;
  height: var(--card-top);
  justify-content: space-between;
  padding-bottom: 2rem;
}

@media (min-width: 1024px) {
  .home-featured-work-asset__title-wrapper {
    height: auto;
    padding-bottom: unset;
    padding-top: 6.4vw;
  }
}

@media (max-width: 767px) {
  .home-featured-work-asset__title {
    white-space: nowrap;
  }

  .home-featured-work-asset__title.h2--s {
    font-size: 3.4rem;
  }

  .home-featured-work-asset__cta :deep(.arrow-link.p1) {
    font-size: 1.8rem;
  }

  .home-featured-work-asset__cta :deep(.arrow-link__svg) {
    display: none;
  }
}

@media (min-width: 1024px) {
  .home-featured-work-asset__cta {
    padding-bottom: 0.46296vw;
  }
}

.home-featured-work-asset__fig-wrapper {
  height: calc(100% - var(--card-top));
  left: 0;
  position: absolute;
  top: var(--card-top);
  width: 100%;
}

@media (min-width: 1024px) {
  .home-featured-work-asset__fig-wrapper {
    height: 100%;
    top: max(23%, 14.6vw); /* stays below the frame guide label on short windows */
  }
}

.home-featured-work-asset__fig {
  height: 100%;
  -webkit-mask-image: -webkit-radial-gradient(#fff, #000);
}

.home-featured-work-asset__fig-link {
  inset: 0;
  position: absolute;
  z-index: 3;
}
</style>
