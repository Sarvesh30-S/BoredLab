<script setup lang="ts">
const clients = [
  { id: 1, title: 'NEEMAN' },
  { id: 2, title: 'ECLIPSE SOLAIRE' },
  { id: 3, title: 'UPSTOX' },
  { id: 4, title: 'VU TELEVISIONS' },
  { id: 5, title: 'PUREIT' },
  { id: 6, title: 'GUFIC' },
  { id: 7, title: 'SPORTZFIRST' },
  { id: 8, title: 'DIVERTER' },
  { id: 9, title: 'THE FUNERAL' },
]
</script>

<template>
  <section class="home-clients">
    <p class="section-title gutters p7 ttu fw440">/ CLIENTS + PARTNERS</p>
    <RulerCarousel :items="clients" />
  </section>
</template>

<style scoped>
.home-clients {
  background-color: transparent;
  padding-top: 12rem;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .home-clients {
    padding-top: 14vw;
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
</style>
