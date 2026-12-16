<script setup lang="ts">
useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: '/media/video/vid-home-hero-poster.webp',
      fetchpriority: 'high',
    },
  ],
})
</script>

<template>
  <main class="route-index">
    <HeroIntroSequence />
    <HomeIntro />
    <LazyHomeFeaturedWork :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazyHomeAbout :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazyHomeClients :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazyReelPlayer :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazyHomeNews :hydrate-on-visible="{ rootMargin: '400px' }" />
    <LazySiteFooter :hydrate-on-visible="{ rootMargin: '400px' }" />
  </main>
</template>
