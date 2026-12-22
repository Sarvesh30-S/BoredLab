<script setup lang="ts">
/**
 * Text that condenses out of a liquid blur once, when its page arrives.
 *
 * The inner layer goes from a wide blur to sharp while the outer one applies a
 * hard alpha threshold, so the soft shapes read as ink pulling into letters.
 * It is CSS only (server-rendered text never flashes first), held until the
 * page transition is over, and all filters are gone once it ends.
 */
defineProps<{ text: string }>()

const isPageTransitioning = useState<boolean>('boredlab-page-transitioning', () => false)
</script>

<template>
  <span class="morph-in" :class="{ 'morph-in--wait': isPageTransitioning }">
    <svg class="morph-in__defs" width="0" height="0" aria-hidden="true" focusable="false">
      <filter id="morph-in-threshold" x="-20%" y="-60%" width="140%" height="220%">
        <feColorMatrix
          type="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -3.6"
        />
      </filter>
    </svg>
    <span class="morph-in__text">{{ text }}</span>
  </span>
</template>

<style scoped>
.morph-in,
.morph-in__text {
  display: block;
}

.morph-in__defs {
  position: absolute;
}

@media (prefers-reduced-motion: no-preference) {
  .morph-in {
    animation: morph-in-threshold 1.4s linear 0.15s backwards;
  }

  .morph-in__text {
    animation: morph-in-text 1.4s linear 0.15s backwards;
  }

  .morph-in--wait,
  .morph-in--wait .morph-in__text {
    animation-play-state: paused;
  }
}

@keyframes morph-in-threshold {
  from,
  to {
    filter: url('#morph-in-threshold') blur(0.4px);
    text-shadow: none;
  }
}

/* Opacity feeds the threshold: the blobs swell first, then sharpen. */
@keyframes morph-in-text {
  0% { filter: blur(0.34em); opacity: 0.25; }
  30% { filter: blur(0.17em); opacity: 0.8; }
  50% { filter: blur(0.1em); opacity: 1; }
  70% { filter: blur(0.05em); opacity: 1; }
  88% { filter: blur(0.014em); opacity: 1; }
  100% { filter: blur(0); opacity: 1; }
}
</style>
