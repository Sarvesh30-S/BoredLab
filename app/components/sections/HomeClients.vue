<script setup lang="ts">
const logo = (file: string, width: number, height: number) => ({ src: `/media/clients/${file}`, width, height })

const clients = [
  { id: 1, title: 'Neeman’s', logo: logo('neemans.png', 286, 144) },
  { id: 2, title: 'Rebloom', logo: logo('rebloom.png', 1364, 270) },
  { id: 3, title: 'Upstox', logo: logo('upstox.svg', 58, 18) },
  { id: 4, title: 'Vu', logo: logo('vu.png', 1382, 504) },
  { id: 5, title: 'Pureit', logo: logo('pureit.png', 262, 114) },
  { id: 6, title: 'Gufic', logo: logo('gufic.png', 246, 141) },
  { id: 7, title: 'SportzFirst', logo: logo('sportzfirst.svg', 114, 72) },
  { id: 8, title: 'Everstage', logo: logo('everstage.svg', 740, 156) },
  { id: 9, title: 'Salus', logo: logo('salus.png', 1075, 357) },
]
</script>

<template>
  <section class="home-clients">
    <h2 class="section-title gutters">Clients and partners</h2>
    <RulerCarousel :items="clients" />
  </section>
</template>

<style scoped>
.home-clients {
  background-color: transparent;
  padding-top: 8rem;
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

.section-title {
  font-size: 2.2rem;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

@media (min-width: 1024px) {
  .section-title {
    font-size: 1.85185vw;
  }
}
</style>
