<script setup lang="ts">
/**
 * Custom cursor label (pointer devices only).
 *
 * Any element with a `data-cursor="Label"` attribute shows that label next to
 * the pointer while hovered, e.g. `<a data-cursor="View project">`.
 * Matches the reference: a zero-size fixed point that lerps towards the
 * pointer at 0.1 per frame, with a p7 uppercase label 2rem to its right that
 * appears/disappears instantly.
 */
const LERP = 0.1

const route = useRoute()
const { reducedMotion } = useReducedMotion()

const cursorRef = ref<HTMLElement | null>(null)
const label = ref('')
const visible = ref(false)

let enabled = false
let hasPointer = false
let rafId = 0
let targetX = 0
let targetY = 0
let currentX = 0
let currentY = 0

const resolveLabel = () => {
  if (!hasPointer) {
    visible.value = false
    return
  }
  const hit = document.elementFromPoint(targetX, targetY)
  const owner = hit?.closest<HTMLElement>('[data-cursor]')
  const text = owner?.dataset.cursor?.trim()
  if (text) {
    label.value = text
    visible.value = true
  } else {
    visible.value = false
  }
}

/* One frame of work: lerp towards the pointer and hit-test at most once. The
   loop sleeps once the label has caught up, so an idle page costs no frames. */
let needsResolve = false
const render = () => {
  const ease = reducedMotion.value ? 1 : LERP
  currentX += (targetX - currentX) * ease
  currentY += (targetY - currentY) * ease
  if (cursorRef.value) {
    cursorRef.value.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
  }
  if (needsResolve) {
    needsResolve = false
    resolveLabel()
  }
  const moving = Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.1
  rafId = moving ? requestAnimationFrame(render) : 0
}

const wake = (resolve = false) => {
  if (resolve) needsResolve = true
  if (!rafId) rafId = requestAnimationFrame(render)
}

const onPointerMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return
  targetX = e.clientX
  targetY = e.clientY
  if (!hasPointer) {
    // First move: start at the pointer instead of sliding in from 0,0.
    currentX = targetX
    currentY = targetY
    hasPointer = true
  }
  wake(true)
}

const onPointerOut = (e: PointerEvent) => {
  // Pointer left the window.
  if (!e.relatedTarget) {
    hasPointer = false
    visible.value = false
  }
}

// Content moves under a still pointer while scrolling (e.g. the featured
// work cards), so re-check what's under it.
const onScroll = () => {
  if (hasPointer) wake(true)
}

onMounted(() => {
  enabled = window.matchMedia('(hover: hover)').matches
  if (!enabled) return
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerout', onPointerOut)
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  if (!enabled) return
  window.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerout', onPointerOut)
  window.removeEventListener('scroll', onScroll)
  cancelAnimationFrame(rafId)
})

// The page under the pointer changes on navigation.
watch(
  () => route.fullPath,
  () => {
    visible.value = false
    nextTick(() => setTimeout(resolveLabel, 50))
  },
)
</script>

<template>
  <div ref="cursorRef" class="cursor" aria-hidden="true">
    <p class="cursor-label p7 ttu fw440" :class="{ 'cursor-label--visible': visible }">
      {{ label }}
    </p>
  </div>
</template>

<style scoped>
.cursor {
  display: none;
  left: 0;
  pointer-events: none;
  position: fixed;
  top: 0;
  z-index: var(--z-cursor);
}

@media (hover: hover) {
  .cursor {
    display: block;
  }
}

.cursor-label {
  color: var(--c-paper);
  left: 2rem;
  opacity: 0;
  position: absolute;
  top: 0;
  white-space: nowrap;
}

.cursor-label--visible {
  opacity: 1;
}
</style>
