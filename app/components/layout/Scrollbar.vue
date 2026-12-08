<script setup lang="ts">
const handleRef = ref<HTMLElement | null>(null)
const thumbHeight = ref(48)
const thumbY = ref(0)

const update = () => {
  if (!import.meta.client) return
  const docHeight = document.documentElement.scrollHeight
  const winHeight = window.innerHeight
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

useWindowResize(update)

onMounted(() => {
  if (!import.meta.client) return
  update()
  window.addEventListener('scroll', update, { passive: true })
})

onUnmounted(() => {
  if (!import.meta.client) return
  window.removeEventListener('scroll', update)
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
