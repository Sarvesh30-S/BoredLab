<script setup lang="ts">
const { start: startLenis } = useLenis()
const { markHeroVisible, markDone } = usePreloader()

onMounted(() => {
  markHeroVisible()
  markDone()
  startLenis()
})
</script>

<template>
  <span class="sr-only" aria-hidden="true" />
</template>
