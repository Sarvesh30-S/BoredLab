<script setup lang="ts">
useHead({ title: 'Our Work | The Bored Lab' })

const { setTheme } = useHeaderTheme()
onMounted(() => setTheme('dark'))
</script>

<template>
  <main class="route-work">
    <WorkShowcase />
    <SiteFooter variant="nav" />
  </main>
</template>

<style scoped>
.route-work {
  background-color: transparent;
  overflow: clip;
  position: relative;
  z-index: 1;
}
</style>
