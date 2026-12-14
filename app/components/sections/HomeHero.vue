<script setup lang="ts">
const { isDone, markHeroVisible } = usePreloader()
const { setTheme } = useHeaderTheme()

const heroRef = ref<HTMLElement | null>(null)
const scrollerRef = ref<HTMLElement | null>(null)
const wrapperRef = ref<HTMLElement | null>(null)
const acetateRef = ref<HTMLElement | null>(null)

const isVisible = ref(true)
const isVideoPlaying = ref(true)
const isLiquidReady = ref(false)

onMounted(() => {
  if (isDone.value) {
    markHeroVisible()
  }
  setTheme('light')
})

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    if (!wrapperRef.value || !acetateRef.value || !scrollerRef.value) return

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.value,
        start: 'top top+=1',
        end: 'bottom top',
        scrub: true,
      },
    })

    tl.to(
      [wrapperRef.value, acetateRef.value],
      {
        xPercent: -10,
        rotate: -15,
        transformOrigin: 'bottom left',
        ease: 'power1.in',
      },
      0,
    )

    ScrollTrigger.create({
      trigger: heroRef.value,
      start: 'top top',
      end: 'bottom top+=32',
      onLeave: () => {
        setTheme('dark')
      },
      onEnterBack: () => {
        setTheme('light')
      },
    })

    ScrollTrigger.create({
      trigger: scrollerRef.value,
      start: 'top top',
      end: 'bottom center',
      onLeave: () => {
        isVideoPlaying.value = false
      },
      onEnterBack: () => {
        isVideoPlaying.value = true
      },
    })
  },
  { scope: heroRef },
)
</script>

<template>
  <section
    ref="heroRef"
    class="home-hero"
    :class="{
      'home-hero--visible': isVisible,
      'home-hero--preloader-done': isDone,
    }"
  >
    <div ref="scrollerRef" class="home-hero__scroller">
      <div class="home-hero__sticky">
        <figure
          class="home-hero__fig bg-loading"
          :class="{ 'home-hero__fig--visible': isDone }"
        >
          <MediaSlot
            slot-id="VID-HOME-HERO"
            :autoplay="isVideoPlaying"
            :autoplay-in-view="false"
            :loop="true"
            :muted="true"
            overscan
          />
        </figure>
      </div>
    </div>

    <div
      ref="acetateRef"
      class="home-hero__layer acetate"
      aria-hidden="true"
    />

    <div
      ref="wrapperRef"
      class="home-hero__wrapper"
      :class="{ 'home-hero__wrapper--liquid': isLiquidReady }"
    >
      <div class="home-hero__wordmark">
        <Wordmark class="home-hero__logo" />
      </div>

      <div v-if="isDone" class="home-hero__liquid-slot">
        <LiquidWordmark
          color="#e8e9ee"
          highlight="#ffffff"
          :viscosity="0.55"
          :trail-length="8"
          :autoplay="true"
          @ready="isLiquidReady = true"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-hero {
  height: 200svh;
  position: relative;
  visibility: hidden;
}

.home-hero--visible {
  visibility: visible;
}

.home-hero__scroller {
  bottom: -100svh;
  left: 0;
  position: absolute;
  right: 0;
  top: 0;
}

.home-hero__sticky {
  height: 100lvh;
  overflow: hidden;
  position: sticky;
  top: 0;
}

.home-hero__fig {
  inset: -0.1rem;
  opacity: 0;
  position: absolute;
  transform: translate(-10%, 124%) rotate(15deg);
}

@media (prefers-reduced-motion: no-preference) {
  .home-hero__fig {
    transition: transform 1s var(--ease-expo-out);
  }
}

.home-hero__fig--visible {
  opacity: 1;
  transform: translate(0) rotate(0);
}

.home-hero__wrapper {
  align-items: flex-end;
  color: var(--c-mist);
  display: flex;
  height: 100svh;
  padding: 0 0.8rem 0.8rem;
  position: relative;
}

@media (min-width: 1024px) {
  .home-hero__wrapper {
    padding: 0 1.27315vw 1.27315vw;
  }
}

.home-hero__wordmark {
  margin-top: auto;
  position: relative;
  width: 100%;
}

.home-hero__logo {
  height: auto;
  width: 100%;
}

.home-hero__wrapper :deep(svg) {
  height: auto;
  position: relative;
}

.home-hero__wrapper--liquid :deep(.preloader__wrapper),
.home-hero__wrapper--liquid :deep(.home-hero__wordmark) {
  opacity: 0 !important;
  pointer-events: none;
}

.home-hero__liquid-slot {
  aspect-ratio: 1684 / 419;
  bottom: 0.8rem;
  left: 0.8rem;
  position: absolute;
  right: 0.8rem;
  z-index: 2;
}

@media (min-width: 1024px) {
  .home-hero__liquid-slot {
    bottom: 1.27315vw;
    left: 1.27315vw;
    right: 1.27315vw;
  }
}

.home-hero__layer {
  height: 100svh;
}

.home-hero__layer.acetate {
  background-color: var(--c-signal);
}

.home-hero--preloader-done .home-hero__layer.acetate {
  background-color: var(--c-acetate);
}

@media (prefers-reduced-motion: no-preference) {
  .home-hero__layer.acetate {
    transition: background-color 0.3s var(--ease-expo-out) 0.2s;
  }
}
</style>
