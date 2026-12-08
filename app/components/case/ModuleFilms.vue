<script setup lang="ts">
import { filmOrientation, filmSlotId, findFilm, type WorkFilm } from '~/data/work-films'

const props = defineProps<{
  films: string[]
}>()

const items = computed(() =>
  props.films
    .map((file) => findFilm(file))
    .filter((f): f is WorkFilm => !!f)
    .map((film, idx) => ({
      film,
      index: String(idx + 1).padStart(2, '0'),
      orientation: filmOrientation(film),
      ratioLabel: ratioLabel(film.width, film.height),
    })),
)

const total = computed(() => String(items.value.length).padStart(2, '0'))

/** Only one film plays with sound at a time; the rest loop silently in view. */
const activeFile = ref<string | null>(null)

const toggle = (file: string) => {
  activeFile.value = activeFile.value === file ? null : file
}

function ratioLabel(w: number, h: number) {
  const r = w / h
  const known: [number, string][] = [[16 / 9, '16:9'], [9 / 16, '9:16'], [3 / 4, '3:4'], [4 / 3, '4:3'], [1, '1:1']]
  const hit = known.find(([v]) => Math.abs(v - r) < 0.03)
  return hit ? hit[1] : r > 1.85 ? 'SCOPE' : `${w}:${h}`
}
</script>

<template>
  <section class="module-films gutters">
    <p class="section-title p7 ttu fw440">/ THE CAMPAIGN</p>
    <h2 class="h1 module-films__title">
      The Films<small class="module-films__count p3">[{{ total }}]</small>
    </h2>

    <ul class="module-films__list">
      <li
        v-for="item in items"
        :key="item.film.file"
        class="module-films__item"
        :class="[`module-films__item--${item.orientation}`, { 'module-films__item--active': activeFile === item.film.file }]"
      >
        <button
          type="button"
          class="module-films__fig bg-loading"
          :style="{ aspectRatio: `${item.film.width} / ${item.film.height}` }"
          :aria-label="activeFile === item.film.file ? `Close ${item.film.title}` : `Play ${item.film.title} with sound`"
          :data-cursor="activeFile === item.film.file ? undefined : `Play (${item.film.duration})`"
          @click="activeFile === item.film.file ? undefined : toggle(item.film.file)"
        >
          <MediaSlot
            :key="`${item.film.file}-${activeFile === item.film.file}`"
            :slot-id="filmSlotId(item.film.file)"
            :autoplay="activeFile === item.film.file"
            :autoplay-in-view="activeFile !== item.film.file"
            :loop="activeFile !== item.film.file"
            :muted="activeFile !== item.film.file"
            :controls="activeFile === item.film.file"
          />
          <span v-if="activeFile !== item.film.file" class="module-films__play p7 ttu fw500">&#9654; Play</span>
        </button>

        <div class="module-films__meta">
          <p class="p7 ttu fw440 module-films__meta-top">
            <span>{{ item.index }} / {{ total }}</span>
            <span>{{ item.ratioLabel }} &middot; {{ item.film.duration }}</span>
          </p>
          <p class="p5 fw440 module-films__name">
            {{ item.film.title }}<template v-if="item.film.note"> <em class="module-films__note">({{ item.film.note }})</em></template>
          </p>
          <button
            v-if="activeFile === item.film.file"
            type="button"
            class="module-films__close p7 ttu fw440"
            @click="toggle(item.film.file)"
          >
            Close &times;
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.module-films {
  padding-bottom: 12rem;
  padding-top: 12rem;
}

@media (min-width: 1024px) {
  .module-films {
    padding-bottom: 13.88889vw;
    padding-top: 13.88889vw;
  }
}

.section-title {
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .section-title {
    padding-bottom: 0.92593vw;
  }
}

.module-films__title {
  display: inline-flex;
  position: relative;
}

.module-films__count {
  left: 100%;
  position: absolute;
  top: 0.6em;
}

.module-films__list {
  align-items: flex-end;
  display: flex;
  flex-wrap: wrap;
  gap: 6rem 0.8rem;
  padding-top: 6rem;
}

@media (min-width: 1024px) {
  .module-films__list {
    gap: 6.94444vw 0.46296vw;
    padding-top: 6.94444vw;
  }
}

/* Mobile: landscape full width, portrait two-up */
.module-films__item--landscape {
  width: 100%;
}

.module-films__item--portrait {
  width: calc(50% - 0.4rem);
}

@media (min-width: 1024px) {
  .module-films__item--landscape {
    width: calc(50% - 0.23148vw);
  }

  .module-films__item--portrait {
    width: calc(25% - 0.34722vw);
  }

  .module-films__item--active.module-films__item--landscape {
    width: 100%;
  }

  .module-films__item--active.module-films__item--portrait {
    width: calc(37.5% - 0.23148vw);
  }
}

@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
  .module-films__item {
    transition: width 0.8s var(--ease-expo-out);
  }
}

.module-films__fig {
  background-color: var(--c-ink);
  display: block;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.module-films__fig :deep(.media-slot) {
  inset: 0;
  position: absolute;
}

.module-films__play {
  background-color: var(--c-signal);
  bottom: 0.8rem;
  color: var(--c-paper);
  left: 0.8rem;
  padding: 0.3em 0.6em;
  position: absolute;
  z-index: 3;
}

@media (hover: hover) {
  .module-films__play {
    opacity: 0;
    transform: translateY(0.6rem);
  }

  .module-films__fig:hover .module-films__play {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .module-films__play {
    transition: opacity 0.4s var(--ease-expo-out), transform 0.6s var(--ease-expo-out);
  }
}

.module-films__meta {
  padding-top: 0.6rem;
  position: relative;
}

.module-films__meta-top {
  display: flex;
  justify-content: space-between;
}

.module-films__name {
  padding-top: 0.4rem;
}

.module-films__note {
  font-style: normal;
  opacity: 0.6;
}

.module-films__close {
  position: absolute;
  right: 0;
  top: 2.4rem;
}
</style>
