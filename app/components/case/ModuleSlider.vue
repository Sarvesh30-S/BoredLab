<script setup lang="ts">
import type { ProjectModuleFrame } from '~/data/projects'

defineProps<{
  label?: string
  frames: ProjectModuleFrame[]
}>()

const wrapperRef = ref<HTMLElement | null>(null)
const innerRef = ref<HTMLElement | null>(null)
const offsetX = ref(0)
const isDragging = ref(false)

let startX = 0
let startOffset = 0

const clampOffset = (val: number): number => {
  if (!wrapperRef.value || !innerRef.value) return val
  const min = Math.min(0, wrapperRef.value.clientWidth - innerRef.value.scrollWidth)
  return Math.max(min, Math.min(0, val))
}

const onPointerDown = (e: PointerEvent) => {
  isDragging.value = true
  startX = e.clientX
  startOffset = offsetX.value
  ;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}

const onPointerMove = (e: PointerEvent) => {
  if (!isDragging.value) return
  const dx = e.clientX - startX
  offsetX.value = clampOffset(startOffset + dx)
}

const onPointerUp = (e: PointerEvent) => {
  if (!isDragging.value) return
  isDragging.value = false
  ;(e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId)
}
</script>

<template>
  <section class="module-slider">
    <div v-if="label" class="module-slider__header gutters p7 ttu fw440">
      <span>/ {{ label }}</span>
      <span>DRAG &rarr;</span>
    </div>
    <div
      ref="wrapperRef"
      class="module-slider__wrapper"
      :class="{ 'is-dragging': isDragging }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <div
        ref="innerRef"
        class="module-slider__inner gutters"
        :style="{ transform: `translate3d(${offsetX}px, 0, 0)` }"
      >
        <figure v-for="frame in frames" :key="`slide-${frame.slotId}`" class="sliders__fig">
          <MediaSlot :slot-id="frame.slotId" :is-fit="true" />
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.module-slider {
  overflow: hidden;
  padding-bottom: 10rem;
}

@media (min-width: 1024px) {
  .module-slider {
    padding-bottom: 12.26852vw;
  }
}

.module-slider__header {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1.6rem;
}

.module-slider__wrapper {
  cursor: grab;
  overflow: hidden;
  touch-action: pan-y;
  user-select: none;
}

.module-slider__wrapper.is-dragging {
  cursor: grabbing;
}

.module-slider__inner {
  display: flex;
  gap: 0.8rem;
  transition: transform 0.08s linear;
  width: max-content;
}

@media (min-width: 1024px) {
  .module-slider__inner {
    gap: 0.46296vw;
  }
}

.sliders__fig {
  flex: 0 0 auto;
  height: 26rem;
  width: 44rem;
}

@media (min-width: 1024px) {
  .sliders__fig {
    height: 33.85417vw;
    width: 56vw;
  }
}
</style>
