<script setup lang="ts">
const A = '/media/about'
const N = '/media/work/neeman/frames'
const U = '/media/work/upstox/frames'

const services = [
  { title: 'AI Ad Films', stills: [`${U}/us-16.jpg`, `${U}/us-21.jpg`, `${A}/cat.jpg`] },
  { title: 'Product & CGI-Style Films', stills: [`${N}/ground-mirror.jpg`, `${A}/splash.jpg`, `${N}/shoe-side.jpg`] },
  { title: 'Brand Films', stills: [`${A}/cafe.jpg`, `${A}/sealink.jpg`, `${A}/cheek.jpg`] },
  { title: 'Vertical Concepts', tall: true, stills: [`${A}/vertical-1.jpg`, `${A}/cricket.jpg`, `${A}/vertical-2.jpg`, `${A}/dial.jpg`] },
]
</script>

<template>
  <section class="services">
    <h2 class="services__title gutters">What we make</h2>
    <ul class="services__list gutters">
      <li v-for="s in services" :key="s.title" class="services__item">
        <NuxtLink to="/work" class="services__link">
          <span class="services__name">{{ s.title }}</span>
          <span class="services__stills" :class="{ 'services__stills--tall': s.tall }" aria-hidden="true">
            <span v-for="(src, i) in s.stills" :key="src" class="services__still" :style="{ '--i': i }">
              <img :src="src" alt="" loading="lazy">
            </span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.services {
  background-color: var(--c-paper);
  padding-top: 9rem;
  position: relative;
}

.services__title {
  font-size: min(7.2rem, 15vw);
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 0.9;
  padding-bottom: 4rem;
}

.services__item {
  border-top: 1px solid var(--c-ink);
}

.services__item:last-child {
  border-bottom: 1px solid var(--c-ink);
}

.services__link {
  display: block;
  padding: 1.6rem 0;
}

.services__name {
  display: block;
  font-size: 2.8rem;
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
}

.services__stills {
  display: grid;
  gap: 0.4rem;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  margin-top: 1.4rem;
}

.services__still {
  aspect-ratio: 16 / 10;
  display: block;
  overflow: hidden;
}

.services__stills--tall .services__still {
  aspect-ratio: 3 / 4;
}

.services__still img {
  display: block;
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.services__link:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 2px;
}

@media (min-width: 1024px) {
  .services {
    padding-top: 9vw;
  }

  .services__title {
    font-size: 12.15278vw;
    line-height: 0.8;
    padding-bottom: 6vw;
  }

  .services__link {
    align-items: center;
    display: flex;
    height: 9.6vw;
    justify-content: space-between;
    padding: 0;
    position: relative;
  }

  .services__name {
    font-size: 4.2vw;
    transition: transform 0.6s var(--ease-expo-out), opacity 0.3s ease;
    white-space: nowrap;
  }

  .services__stills {
    display: flex;
    gap: 0.4vw;
    height: 100%;
    margin: 0;
    padding: 0.4vw 0;
    position: absolute;
    right: 0;
  }

  .services__still,
  .services__stills--tall .services__still {
    aspect-ratio: 16 / 9;
    height: 100%;
  }

  .services__stills--tall .services__still {
    aspect-ratio: 3 / 4;
  }
}

/* Pointer devices: one frame at rest, the rest slide in, other rows step back. */
@media (min-width: 1024px) and (hover: hover) {
  .services__still {
    transition: clip-path 0.55s var(--ease-expo-out);
  }

  .services__still:not(:last-child) {
    clip-path: inset(0 0 0 100%);
    transition-delay: calc((3 - var(--i)) * 45ms);
  }

  .services__link:hover .services__still:not(:last-child),
  .services__link:focus-visible .services__still:not(:last-child) {
    clip-path: inset(0);
  }

  .services__link:hover .services__name,
  .services__link:focus-visible .services__name {
    transform: translateX(1vw);
  }

  .services__list:hover .services__link:not(:hover) .services__name {
    opacity: 0.25;
  }
}

@media (prefers-reduced-motion: reduce) {
  .services__still,
  .services__name {
    transition: none;
  }
}
</style>
