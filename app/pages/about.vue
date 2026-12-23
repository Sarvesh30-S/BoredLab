<script setup lang="ts">
useHead({ title: 'About | The Bored Lab' })

const { setTheme } = useHeaderTheme()
onMounted(() => setTheme('dark'))
</script>

<template>
  <main class="route-about">
    <AboutHero />
    <AboutMaking />
    <AboutWall />
    <AboutServices />
    <AboutSketch />
  </main>
</template>

<style scoped>
.route-about {
  background-color: transparent; /* the shared dot pattern shows through */
  overflow-x: clip;
  position: relative;
  z-index: 1;
}
</style>
