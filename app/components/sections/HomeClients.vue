<script setup lang="ts">
const sectionRef = ref<HTMLElement | null>(null)
const listRef = ref<HTMLElement | null>(null)

const clients = [
  'Neeman',
  'Eclipse Solaire',
  'Upstox',
  'Studio Partner 04',
  'Brand Lab 05',
  'Collective 06',
  'House of Motion',
  'Future Works',
  'Digital Foundry',
  'Signal Group',
  'Aether Labs',
  'Mono Studio',
]

const { reducedMotion } = useReducedMotion()

useScrollTrigger(
  ({ gsap, ScrollTrigger }) => {
    if (!listRef.value || reducedMotion.value) return
    const slashes = [...listRef.value.querySelectorAll('i')]
    const names = [...listRef.value.querySelectorAll('.home-client__wrapper')]

    const tl = gsap.timeline({ paused: true })
    tl.set(slashes, { autoAlpha: 1, stagger: { each: 0.05 } }, 0).set(
      names,
      { autoAlpha: 1, stagger: { each: 0.03 } },
      Math.max(0, (slashes.length - 1) * 0.03),
    )

    ScrollTrigger.create({
      trigger: listRef.value,
      start: 'top 85%',
      once: true,
      onEnter: () => tl.play(0),
    })
  },
  { scope: sectionRef },
)
</script>

<template>
  <section ref="sectionRef" class="home-clients gutters">
    <p class="section-title p7 ttu fw440">/ CLIENTS + PARTNERS</p>
    <ul ref="listRef" class="home-clients__list h3 slash-light">
      <li v-for="(client, idx) in clients" :key="client" class="home-client">
        <template v-if="idx > 0">
          <i :class="{ 'is-visible': reducedMotion }">/</i>&nbsp;
        </template>
        <span class="home-client__wrapper" :class="{ 'is-visible': reducedMotion }">
          {{ client }}
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.home-clients {
  background-color: transparent;
  padding-top: 16rem;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .home-clients {
    padding-top: 18.75vw;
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

.home-clients__list {
  column-gap: 0.2em;
  display: flex;
  flex-wrap: wrap;
  padding-bottom: 0.8rem;
  padding-top: 1.6rem;
}

@media (min-width: 1024px) {
  .home-clients__list {
    padding-bottom: 0.5787vw;
    padding-top: 0.69444vw;
  }
}

.home-client {
  align-items: center;
  display: flex;
}

.home-client i,
.home-client__wrapper {
  opacity: 0;
}

.home-client i.is-visible,
.home-client__wrapper.is-visible {
  opacity: 1;
}
</style>
