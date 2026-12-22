<script setup lang="ts">
import { getMediaSlot } from '~/data/media-manifest'

const props = withDefaults(
  defineProps<{
    slotId: string
    aspectRatio?: string
    fit?: 'cover' | 'contain'
    focalPoint?: string
    isFit?: boolean
    autoplay?: boolean
    autoplayInView?: boolean
    loop?: boolean
    muted?: boolean
    controls?: boolean
    loading?: 'lazy' | 'eager'
    overscan?: boolean
    preview?: boolean
  }>(),
  {
    aspectRatio: undefined,
    fit: undefined,
    focalPoint: undefined,
    isFit: true,
    autoplay: false,
    autoplayInView: true,
    loop: true,
    muted: true,
    controls: false,
    loading: 'lazy',
    overscan: false,
    preview: false,
  },
)

const spec = computed(() => getMediaSlot(props.slotId))
const resolvedRatio = computed(() => props.aspectRatio ?? spec.value.aspectRatio)
const resolvedFit = computed(() => props.fit ?? spec.value.fit ?? 'cover')
const resolvedFocal = computed(() => props.focalPoint ?? spec.value.focalPoint ?? '50% 50%')

const {
  public: { mediaBaseUrl },
} = useRuntimeConfig()

const normalizedMediaBase = computed(() => (mediaBaseUrl || '').replace(/\/+$/, ''))

const resolveMediaUrl = (url: string | null | undefined): string | null => {
  if (!url) return null
  if (
    normalizedMediaBase.value &&
    url.startsWith('/media/work/') &&
    url.endsWith('.mp4') &&
    !url.includes('upstox-us-stock')
  ) {
    // GitHub Releases serves assets flat by filename under /releases/download/<tag>/
    if (normalizedMediaBase.value.includes('/releases/download/')) {
      const filename = url.split('/').pop()
      return filename ? `${normalizedMediaBase.value}/${filename}` : url
    }
    return `${normalizedMediaBase.value}${url}`
  }
  return url
}

const resolvedSrc = computed(() => resolveMediaUrl(spec.value.src))
const resolvedSrcMobile = computed(() => resolveMediaUrl(spec.value.srcMobile))
const resolvedPoster = computed(() => resolveMediaUrl(spec.value.poster))
const resolvedRenditions = computed(() => {
  const r = spec.value.renditions
  return r ? { high: resolveMediaUrl(r.high), medium: resolveMediaUrl(r.medium), low: resolveMediaUrl(r.low) } : null
})
</script>

<template>
  <div
    class="media-slot"
    :class="{
      'media-slot--fit': isFit,
      'media-slot--overscan': overscan,
      'media-slot--placeholder': !resolvedSrc,
    }"
    :style="!isFit ? { aspectRatio: resolvedRatio } : undefined"
    :data-slot-id="spec.id"
  >
    <template v-if="resolvedSrc">
      <BaseVideo
        v-if="spec.kind === 'video'"
        :src="resolvedSrc"
        :src-mobile="resolvedSrcMobile"
        :renditions="resolvedRenditions"
        :poster="resolvedPoster"
        :alt="spec.alt"
        :is-fit="isFit"
        :fit="resolvedFit"
        :focal-point="resolvedFocal"
        :autoplay="autoplay"
        :autoplay-in-view="autoplayInView"
        :loop="loop"
        :muted="muted"
        :controls="controls"
        :preview="preview"
      />
      <BaseImage
        v-else
        :src="resolvedSrc"
        :alt="spec.alt"
        :is-fit="isFit"
        :fit="resolvedFit"
        :focal-point="resolvedFocal"
        :loading="loading"
      />
    </template>

    <div
      v-else
      class="media-slot__placeholder"
      role="img"
      :aria-label="`${spec.id} placeholder (${spec.aspectRatio})`"
    >
      <svg
        class="media-slot__cross"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line x1="0" y1="0" x2="100" y2="100" vector-effect="non-scaling-stroke" />
        <line x1="100" y1="0" x2="0" y2="100" vector-effect="non-scaling-stroke" />
      </svg>
      <div class="media-slot__meta p7 ttu">
        <span class="media-slot__id fw500">{{ spec.id }}</span>
        <span class="media-slot__spec">{{ spec.aspectRatio }} · {{ spec.recommendedSize }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.media-slot {
  overflow: hidden;
  position: relative;
  width: 100%;
}

.media-slot--fit {
  height: 100%;
}

.media-slot--overscan {
  inset: -1px;
  position: absolute;
  width: auto;
}

.media-slot__placeholder {
  align-items: center;
  background-color: var(--c-canvas);
  border: 1px solid rgba(11, 11, 11, 0.16);
  color: var(--c-ink);
  display: flex;
  height: 100%;
  justify-content: center;
  position: relative;
  width: 100%;
}

.media-slot__cross {
  height: 100%;
  inset: 0;
  pointer-events: none;
  position: absolute;
  width: 100%;
}

.media-slot__cross line {
  stroke: rgba(11, 11, 11, 0.14);
  stroke-width: 1;
}

.media-slot__meta {
  background-color: var(--c-paper);
  border: 1px solid rgba(11, 11, 11, 0.2);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  max-width: 90%;
  padding: 0.6rem 0.9rem;
  position: relative;
  text-align: center;
  z-index: 1;
}

.media-slot__spec {
  opacity: 0.7;
}
</style>
