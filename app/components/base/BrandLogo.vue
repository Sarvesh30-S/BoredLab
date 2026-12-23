<script setup lang="ts">
import { LOGO_BOX_PATH, LOGO_BOX_SPAN, LOGO_COLORS, LOGO_FLIP, LOGO_LAB_GLYPHS, LOGO_VIEWBOX, LOGO_WORD_GLYPHS } from '~/data/brand-logo'

/**
 * The Bored Lab logo, exactly as in the official vector file: same shapes, same
 * yellow-to-orange Lab box. "TheBored" takes currentColor, which the parent sets
 * to the file's white (on dark) or black (on light).
 */
/** Every copy defines the same gradient, so a shared id is safe (and hydrates cleanly). */
const gradientId = 'brand-logo-box'
const viewBox = `${LOGO_VIEWBOX.x} ${LOGO_VIEWBOX.y} ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`
</script>

<template>
  <svg class="brand-logo" :viewBox="viewBox" role="img" aria-label="The Bored Lab" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient :id="gradientId" gradientUnits="userSpaceOnUse" :x1="LOGO_BOX_SPAN.x0" y1="0" :x2="LOGO_BOX_SPAN.x1" y2="0">
        <stop offset="0" :stop-color="LOGO_COLORS.boxFrom" />
        <stop offset="1" :stop-color="LOGO_COLORS.boxTo" />
      </linearGradient>
    </defs>
    <g :transform="LOGO_FLIP">
      <g class="brand-logo__word">
        <path v-for="(g, i) in LOGO_WORD_GLYPHS" :key="i" :transform="`translate(${g.tx} ${g.ty})`" :d="g.d" />
      </g>
      <path :fill="`url(#${gradientId})`" :d="LOGO_BOX_PATH" />
      <g class="brand-logo__lab">
        <path v-for="(g, i) in LOGO_LAB_GLYPHS" :key="i" :transform="`translate(${g.tx} ${g.ty})`" :d="g.d" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.brand-logo {
  display: block;
  height: 100%;
  overflow: visible;
  width: auto;
}

.brand-logo__word {
  fill: currentColor;
  transition: fill var(--dur-color) var(--ease-expo-out);
}

.brand-logo__lab {
  fill: #000000;
}
</style>
