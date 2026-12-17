<script setup lang="ts">
import { LOGO_BOX_PATH, LOGO_FLIP, LOGO_LAB_GLYPHS, LOGO_VIEWBOX, LOGO_WORD_GLYPHS } from '~/data/brand-logo'

/**
 * The Bored Lab logo, drawn from the official vector file. Colours come from
 * the site tokens instead of the file's orange gradient: "TheBored" takes
 * currentColor and the Lab box takes the signal accent, so the mark follows
 * the header's light/dark switch.
 */
const viewBox = `${LOGO_VIEWBOX.x} ${LOGO_VIEWBOX.y} ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`
</script>

<template>
  <svg class="brand-logo" :viewBox="viewBox" role="img" aria-label="The Bored Lab" xmlns="http://www.w3.org/2000/svg">
    <g :transform="LOGO_FLIP">
      <g class="brand-logo__word">
        <path v-for="(g, i) in LOGO_WORD_GLYPHS" :key="i" :transform="`translate(${g.tx} ${g.ty})`" :d="g.d" />
      </g>
      <path class="brand-logo__box" :d="LOGO_BOX_PATH" />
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

.brand-logo__box {
  fill: var(--c-signal);
}

.brand-logo__lab {
  fill: #0b0b0b;
}
</style>
