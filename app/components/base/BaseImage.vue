<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src: string
    alt?: string
    isFit?: boolean
    fit?: 'cover' | 'contain'
    focalPoint?: string
    loading?: 'lazy' | 'eager'
  }>(),
  {
    alt: '',
    isFit: true,
    fit: 'cover',
    focalPoint: '50% 50%',
    loading: 'lazy',
  },
)

const isLoaded = ref(false)
const imgRef = ref<HTMLImageElement | null>(null)

const onLoad = () => {
  isLoaded.value = true
}

onMounted(() => {
  if (imgRef.value?.complete && imgRef.value.naturalWidth > 0) {
    isLoaded.value = true
  }
})
</script>

<template>
  <div
    class="base-image"
    :class="{
      'base-image--fit': isFit,
      'base-image--loaded': isLoaded,
    }"
  >
    <img
      ref="imgRef"
      class="base-image__img"
      :src="src"
      :alt="alt"
      :loading="loading"
      decoding="async"
      :style="{
        objectFit: fit,
        objectPosition: focalPoint,
      }"
      @load="onLoad"
    >
  </div>
</template>

<style scoped>
.base-image {
  display: block;
  position: relative;
  width: 100%;
}

.base-image--fit {
  height: 100%;
}

.base-image--fit .base-image__img {
  height: 100%;
  width: 100%;
}

.base-image__img {
  opacity: 0;
  position: relative;
  transition: opacity 0.6s var(--ease-quart-out);
  z-index: 2;
}

.base-image--loaded .base-image__img {
  opacity: 1;
}
</style>
