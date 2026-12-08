<script setup lang="ts">
/**
 * One-screen gallery: a 16:9 stage (crossfading image, before/after compare, or a
 * line-up row), prev/next + counter, and a thumbnail rail. v-model is the index.
 */
export interface GalleryLineupItem { src: string; alt: string; label: string; selected?: boolean }
export interface GalleryItem {
  kind: 'image' | 'compare' | 'lineup'
  alt: string
  thumb: string
  /** Short tag on the thumb / counter, e.g. "3A" */
  tag?: string
  src?: string
  fit?: 'cover' | 'contain'
  compare?: { mono: string; bloom: string; monoLabel?: string; bloomLabel?: string }
  lineup?: GalleryLineupItem[]
}

const props = defineProps<{ items: GalleryItem[]; label: string }>()
const index = defineModel<number>({ default: 0 })

const item = computed(() => props.items[index.value] ?? props.items[0]!)
const pad = (n: number) => String(n).padStart(2, '0')
const go = (i: number) => {
  const n = props.items.length
  index.value = ((i % n) + n) % n
}

/* Keep the active thumb in view inside the rail */
const railRef = ref<HTMLElement | null>(null)
watch(index, async () => {
  await nextTick()
  const rail = railRef.value
  const el = rail?.querySelector<HTMLElement>('.is-active')
  if (!rail || !el) return
  const left = el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2
  rail.scrollTo({ left, behavior: 'smooth' })
})

/* Touch swipe on the stage (not on compare plates, which own their drag) */
let sx = 0
let sy = 0
const onDown = (e: PointerEvent) => {
  sx = e.clientX
  sy = e.clientY
}
const onUp = (e: PointerEvent) => {
  if (e.pointerType === 'mouse' || item.value.kind === 'compare') return
  const dx = e.clientX - sx
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - sy)) go(index.value + (dx < 0 ? 1 : -1))
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'ArrowRight') { e.preventDefault(); go(index.value + 1) }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(index.value - 1) }
}
</script>

<template>
  <div class="gallery" role="group" :aria-label="label" tabindex="0" @keydown="onKey">
    <div class="gallery__stage" @pointerdown="onDown" @pointerup="onUp">
      <Transition name="gallery-x">
        <div :key="index" class="gallery__slide">
          <img
            v-if="item.kind === 'image'"
            class="gallery__img"
            :class="{ 'gallery__img--contain': item.fit === 'contain' }"
            :src="item.src"
            :alt="item.alt"
            decoding="async"
            draggable="false"
          >
          <ProcessCompare
            v-else-if="item.kind === 'compare' && item.compare"
            :mono="item.compare.mono"
            :bloom="item.compare.bloom"
            :alt="item.alt"
            :mono-label="item.compare.monoLabel"
            :bloom-label="item.compare.bloomLabel"
            ratio="16 / 9"
          />
          <ul v-else-if="item.kind === 'lineup'" class="gallery__lineup">
            <li v-for="l in item.lineup" :key="l.src" class="gallery__lineup-item" :class="{ 'is-selected': l.selected }">
              <img :src="l.src" :alt="l.alt" decoding="async" draggable="false">
              <span class="p8 ttu fw440">{{ l.label }}</span>
            </li>
          </ul>
        </div>
      </Transition>

      <div class="gallery__controls">
        <button type="button" class="gallery__btn p7 ttu fw440" aria-label="Previous" @click="go(index - 1)">&larr;</button>
        <span class="gallery__count p7 fw440">
          <template v-if="item.tag">{{ item.tag }} · </template>{{ pad(index + 1) }}/{{ pad(items.length) }}
        </span>
        <button type="button" class="gallery__btn p7 ttu fw440" aria-label="Next" @click="go(index + 1)">&rarr;</button>
      </div>
    </div>

    <ol ref="railRef" class="gallery__rail" aria-label="Frames">
      <li v-for="(it, i) in items" :key="i">
        <button
          type="button"
          class="gallery__thumb"
          :class="{ 'is-active': i === index }"
          :aria-label="`Show ${it.alt}`"
          :aria-current="i === index"
          @click="go(i)"
        >
          <img :src="it.thumb" alt="" loading="lazy" decoding="async" draggable="false">
          <span v-if="it.tag" class="gallery__thumb-tag p8 fw440">{{ it.tag }}</span>
        </button>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.gallery {
  outline: none;
}

.gallery:focus-visible .gallery__stage {
  outline: 0.2rem solid var(--c-signal);
  outline-offset: 0.2rem;
}

.gallery__stage {
  aspect-ratio: 16 / 9;
  background-color: var(--c-mist);
  overflow: hidden;
  position: relative;
  touch-action: pan-y;
}

.gallery__slide {
  inset: 0;
  position: absolute;
}

.gallery__img {
  height: 100%;
  object-fit: cover;
  user-select: none;
  width: 100%;
}

.gallery__img--contain {
  object-fit: contain;
}

/* Line-up row: equal portrait cards across the stage */
.gallery__lineup {
  display: flex;
  gap: 0.4rem;
  height: 100%;
  /* Bottom padding keeps the labels clear of the prev/next pill */
  padding: 0.8rem 0.8rem 4rem;
}

@media (min-width: 1024px) {
  .gallery__lineup {
    gap: 0.46296vw;
    padding: 0.92593vw 0.92593vw 3.24074vw;
  }
}

.gallery__lineup-item {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}

.gallery__lineup-item img {
  flex: 1 1 auto;
  min-height: 0;
  object-fit: cover;
  object-position: 50% 0;
  width: 100%;
}

.gallery__lineup-item:not(.is-selected) img {
  filter: grayscale(1);
}

/* Hovering a grey option brings its real colour back */
@media (hover: hover) {
  .gallery__lineup-item:not(.is-selected):hover img {
    filter: grayscale(0);
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .gallery__lineup-item img {
    transition: filter 0.6s var(--ease-expo-out);
  }
}

.gallery__lineup-item.is-selected span {
  color: var(--c-signal);
}

.gallery__controls {
  align-items: center;
  background-color: var(--c-paper);
  border-radius: 2rem;
  bottom: 0.8rem;
  display: flex;
  gap: 0.4rem;
  padding: 0.2rem;
  position: absolute;
  right: 0.8rem;
  z-index: 2;
}

@media (min-width: 1024px) {
  .gallery__controls {
    bottom: 0.69444vw;
    right: 0.69444vw;
  }
}

.gallery__btn {
  border-radius: 50%;
  color: var(--c-ink);
  height: 2.6rem;
  width: 2.6rem;
}

@media (min-width: 1024px) {
  .gallery__btn {
    height: 1.73611vw;
    width: 1.73611vw;
  }
}

@media (hover: hover) {
  .gallery__btn:hover {
    background-color: var(--c-signal);
    color: var(--c-paper);
  }
}

.gallery__count {
  min-width: 5.6rem;
  text-align: center;
}

@media (min-width: 1024px) {
  .gallery__count {
    min-width: 4.5vw;
  }
}

.gallery__rail {
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
  padding-top: 0.8rem;
  scrollbar-width: none;
}

.gallery__rail::-webkit-scrollbar {
  display: none;
}

@media (min-width: 1024px) {
  .gallery__rail {
    gap: 0.34722vw;
    padding-top: 0.46296vw;
  }
}

.gallery__thumb {
  aspect-ratio: 16 / 10;
  background-color: var(--c-mist);
  display: block;
  opacity: 0.4;
  overflow: hidden;
  position: relative;
  width: 7.2rem;
}

@media (min-width: 1024px) {
  .gallery__thumb {
    width: 4.86111vw;
  }
}

.gallery__thumb img {
  height: 100%;
  object-fit: cover;
  object-position: 50% 20%;
  width: 100%;
}

.gallery__thumb.is-active {
  opacity: 1;
  outline: 0.15rem solid var(--c-signal);
  outline-offset: -0.15rem;
}

@media (hover: hover) {
  .gallery__thumb:hover {
    opacity: 1;
  }
}

.gallery__thumb-tag {
  background-color: var(--c-ink);
  bottom: 0.2rem;
  color: var(--c-paper);
  left: 0.2rem;
  padding: 0 0.3rem;
  position: absolute;
}

@media (prefers-reduced-motion: no-preference) {
  .gallery__thumb {
    transition: opacity 0.3s var(--ease-expo-out);
  }

  .gallery-x-enter-active,
  .gallery-x-leave-active {
    transition: opacity 0.6s var(--ease-expo-out), transform 0.9s var(--ease-expo-out);
  }

  .gallery-x-enter-from {
    opacity: 0;
    transform: scale(1.03);
  }

  .gallery-x-leave-to {
    opacity: 0;
  }
}
</style>
