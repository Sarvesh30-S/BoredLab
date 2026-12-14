<script setup lang="ts">
import { WORDMARK_LETTERS, WORDMARK_LINE_PATH } from '~/data/wordmark-paths'

withDefaults(
  defineProps<{
    compact?: boolean
  }>(),
  {
    compact: false,
  },
)
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :viewBox="compact ? '0 102 1684 317' : '0 0 1684 419'"
    fill="currentColor"
    role="img"
    aria-label="The Bored Lab"
    class="wordmark-svg"
  >
    <!-- Continuous horizontal bar running through BORED—LAB (scaleX 0->1, scaleY 3.6->1 in preloader) -->
    <path
      class="logo__line"
      :d="WORDMARK_LINE_PATH"
    />

    <g
      v-for="(letter, idx) in WORDMARK_LETTERS"
      :key="idx"
      class="logo__letter"
    >
      <path
        v-for="(shape, sIdx) in letter"
        :key="sIdx"
        class="logo__shape"
        :class="`logo__shape--${shape.scaleType}`"
        :d="shape.d"
      />
    </g>
  </svg>
</template>
