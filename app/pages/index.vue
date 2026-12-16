<script setup lang="ts">
useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: '/media/intro/manga-bg-dense.webp',
      fetchpriority: 'high',
    },
  ],
})
</script>

<template>
  <main class="route-index">
    <EditorialBookIntro />
    <HomeIntro />
    <LazyHomeFeaturedWork :hydrate-on-visible="{ rootMargin: '1600px' }" />
    <LazyHomeAbout :hydrate-on-visible="{ rootMargin: '1600px' }" />
    <LazyHomeClients :hydrate-on-visible="{ rootMargin: '1600px' }" />
    <LazyReelPlayer :hydrate-on-visible="{ rootMargin: '1600px' }" />
    <LazyHomeNews :hydrate-on-visible="{ rootMargin: '1600px' }" />
    <LazySiteFooter :hydrate-on-visible="{ rootMargin: '1600px' }" />
  </main>
</template>
