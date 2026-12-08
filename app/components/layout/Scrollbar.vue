<script setup lang="ts">
const handleRef = ref<HTMLElement | null>(null)
const thumbHeight = ref(48)
const thumbY = ref(0)

/* Page and window heights are measured only when the layout resizes, so the
   scroll handler never forces a layout read mid-scroll. */
let docHeight = 0
let winHeight = 0
const measure = () => {
  docHeight = document.documentElement.scrollHeight
  winHeight = window.innerHeight
  update()
}

let ro: ResizeObserver | null = null

const update = () => {
  if (!import.meta.client) return
  if (docHeight <= winHeight) {
    thumbHeight.value = winHeight
    thumbY.value = 0
    return
  }
  const ratio = winHeight / docHeight
  const minH = Math.max(40, winHeight * 0.05)
  const h = Math.max(minH, winHeight * ratio)
  const maxScroll = docHeight - winHeight
  const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
  thumbHeight.value = h
  thumbY.value = progress * (winHeight - h)
}

useWindowResize(measure)

onMounted(() => {
  if (!import.meta.client) return
  measure()
  window.addEventListener('scroll', update, { passive: true })
  // Page content grows/shrinks (navigation, tabs, lazy media): re-measure then
  ro = new ResizeObserver(measure)
  ro.observe(document.body)
})

onUnmounted(() => {
  if (!import.meta.client) return
  window.removeEventListener('scroll', update)
  ro?.disconnect()
})
</script>

<template>
  <div class="scrollbar" aria-hidden="true">
    <div class="scrollbar__wrapper">
      <div
        ref="handleRef"
        class="scrollbar__handle"
        :style="{
          height: `${thumbHeight}px`,
          transform: `translate3d(0, ${thumbY}px, 0)`,
        }"
      />
    </div>
  </div>
</template>

<style scoped>
.scrollbar {
  display: none;
}

@media (hover: hover) {
  .scrollbar {
    bottom: 0;
    display: block;
    pointer-events: none;
    position: fixed;
    right: 0;
    top: 0;
    z-index: var(--z-scrollbar);
  }
}

.scrollbar__wrapper {
  height: 100%;
  position: relative;
}

.scrollbar__handle {
  background-color: var(--c-ink);
  min-height: 4.62963vw;
  position: absolute;
  right: 0;
  width: 0.46296vw;
}
</style>
