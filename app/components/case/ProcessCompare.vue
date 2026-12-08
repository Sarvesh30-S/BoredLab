<script setup lang="ts">
/**
 * Before/after plate: the monochrome start state sits on top and is wiped away to
 * reveal the blush-pink end state. A native range input drives it (drag, click,
 * keyboard); on first view it sweeps from mono to half-bloom once.
 */
const props = withDefaults(
  defineProps<{
    mono: string
    bloom: string
    alt: string
    monoLabel?: string
    bloomLabel?: string
    ratio?: string
  }>(),
  { monoLabel: 'Start state', bloomLabel: 'End state', ratio: '1360 / 768' },
)

const rootRef = ref<HTMLElement | null>(null)
// 0 = mono plate covers everything; sweeps to 50 on first view
const pos = ref(0)
const touched = ref(false)
const { reducedMotion } = useReducedMotion()

let io: IntersectionObserver | null = null
onMounted(() => {
  if (!rootRef.value) return
  if (reducedMotion.value) {
    pos.value = 50
    return
  }
  io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        if (!touched.value) pos.value = 50
        io?.disconnect()
      }
    },
    { threshold: 0.45 },
  )
  io.observe(rootRef.value)
})
onBeforeUnmount(() => io?.disconnect())

const onInput = (e: Event) => {
  touched.value = true
  pos.value = Number((e.target as HTMLInputElement).value)
}
</script>

<template>
  <div
    ref="rootRef"
    class="compare"
    :class="{ 'compare--touched': touched }"
    :style="{ '--pos': `${pos}%`, aspectRatio: props.ratio }"
  >
    <img class="compare__img" :src="bloom" :alt="`${alt}, end state`" loading="lazy" decoding="async" draggable="false">
    <img
      class="compare__img compare__img--mono"
      :src="mono"
      :alt="`${alt}, start state`"
      loading="lazy"
      decoding="async"
      draggable="false"
    >
    <span class="compare__label compare__label--bloom p8 ttu fw440">{{ bloomLabel }}</span>
    <span class="compare__label compare__label--mono p8 ttu fw440">{{ monoLabel }}</span>
    <span class="compare__handle" aria-hidden="true">
      <span class="compare__pill p8 ttu fw440">&larr; Drag &rarr;</span>
    </span>
    <input
      class="compare__range"
      type="range"
      min="0"
      max="100"
      step="0.1"
      :value="pos"
      :aria-label="`Reveal ${alt}: start state to end state`"
      @input="onInput"
    >
  </div>
</template>

<style scoped>
.compare {
  background-color: var(--c-canvas);
  overflow: hidden;
  position: relative;
  user-select: none;
  width: 100%;
}

.compare__img {
  height: 100%;
  inset: 0;
  object-fit: cover;
  position: absolute;
  width: 100%;
}

/* Mono plate covers everything right of the handle */
.compare__img--mono {
  clip-path: inset(0 0 0 var(--pos));
}

.compare__handle {
  background-color: var(--c-paper);
  bottom: 0;
  left: var(--pos);
  pointer-events: none;
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  width: 0.1rem;
}

@media (min-width: 1024px) {
  .compare__handle {
    width: 0.11574vw;
  }
}

.compare__pill {
  background-color: var(--c-paper);
  border-radius: 2rem;
  color: var(--c-ink);
  left: 50%;
  padding: 0.3rem 0.8rem;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  white-space: nowrap;
}

.compare__label {
  background-color: rgba(11, 11, 11, 0.55);
  border-radius: 2rem;
  bottom: 0.8rem;
  color: var(--c-paper);
  padding: 0.2rem 0.7rem;
  position: absolute;
}

.compare__label--bloom {
  left: 0.8rem;
}

.compare__label--mono {
  right: 0.8rem;
}

@media (min-width: 1024px) {
  .compare__label {
    bottom: 0.69444vw;
  }

  .compare__label--bloom {
    left: 0.69444vw;
  }

  .compare__label--mono {
    right: 0.69444vw;
  }
}

.compare__range {
  appearance: none;
  background: transparent;
  cursor: ew-resize;
  height: 100%;
  inset: 0;
  margin: 0;
  opacity: 0;
  position: absolute;
  width: 100%;
}

.compare__range::-webkit-slider-thumb {
  appearance: none;
  height: 100vh;
  width: 4rem;
}

.compare__range:focus-visible ~ .compare__handle,
.compare:has(.compare__range:focus-visible) .compare__pill {
  outline: 0.2rem solid var(--c-signal);
}

@media (prefers-reduced-motion: no-preference) {
  .compare:not(.compare--touched) .compare__img--mono {
    transition: clip-path 1.6s var(--ease-expo-out);
  }

  .compare:not(.compare--touched) .compare__handle {
    transition: left 1.6s var(--ease-expo-out);
  }
}
</style>
