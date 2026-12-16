<script setup lang="ts">
useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      href: '/media/intro/manga-bg-dense-mobile.webp',
      media: '(max-width: 1023px)',
      fetchpriority: 'high',
    },
    {
      rel: 'preload',
      as: 'image',
      href: '/media/intro/manga-bg-dense.webp',
      media: '(min-width: 1024px)',
      fetchpriority: 'high',
    },
  ],
})
</script>

<template>
  <main class="route-index">
    <EditorialBookIntro />
    <HomeIntro />
    <LazyHomeFeaturedWork :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazyHomeAbout :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazyHomeClients :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazyReelPlayer :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazyHomeNews :hydrate-on-visible="{ rootMargin: '600px' }" />
    <LazySiteFooter :hydrate-on-visible="{ rootMargin: '600px' }" />
  </main>
</template>
