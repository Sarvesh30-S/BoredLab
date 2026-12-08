<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')
</script>

<template>
  <div>
    <SiteHeader />
    <Preloader :is-home="isHome" />
    <Scrollbar />
    <Cursor />
    <NuxtPage />
  </div>
</template>
