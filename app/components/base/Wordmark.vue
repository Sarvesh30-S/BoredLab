<script setup lang="ts">
// Temporary Bored Lab wordmark SVG matching the reference 1684x419 chunky geometric
// crossbar style ("BORED—LAB") with separable .logo__line + .logo__letter + .logo__shape--xy/x/y groups.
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
      d="M0 215.276h1684v90.04H0z"
    />

    <!-- B (0..184) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M0 102h74v316.592H0z" />
      <path class="logo__shape logo__shape--x" d="M0 102h172v84H0z" />
      <path class="logo__shape logo__shape--x" d="M0 334.592h172v84H0z" />
      <path class="logo__shape logo__shape--y" d="M110 102h74v113.276h-74z" />
      <path class="logo__shape logo__shape--y" d="M110 305.316h74v113.276h-74z" />
    </g>

    <!-- O (206..394) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M206 102h74v316.592h-74z" />
      <path class="logo__shape logo__shape--xy" d="M320 102h74v316.592h-74z" />
      <path class="logo__shape logo__shape--x" d="M206 102h188v84H206z" />
      <path class="logo__shape logo__shape--x" d="M206 334.592h188v84H206z" />
    </g>

    <!-- R (416..604) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M416 102h74v316.592h-74z" />
      <path class="logo__shape logo__shape--x" d="M416 102h176v84H416z" />
      <path class="logo__shape logo__shape--y" d="M530 102h74v118h-74z" />
      <path class="logo__shape logo__shape--xy" d="M500 305.316h74l30 113.276h-74z" />
    </g>

    <!-- E (626..800) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M626 102h74v316.592h-74z" />
      <path class="logo__shape logo__shape--x" d="M626 102h174v84H626z" />
      <path class="logo__shape logo__shape--x" d="M626 334.592h174v84H626z" />
    </g>

    <!-- D (822..1010) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M822 102h74v316.592h-74z" />
      <path class="logo__shape logo__shape--x" d="M822 102h164v84H822z" />
      <path class="logo__shape logo__shape--x" d="M822 334.592h164v84H822z" />
      <path class="logo__shape logo__shape--y" d="M936 126h74v268.592h-74z" />
    </g>

    <!-- Word bridge gap (1010..1086): .logo__line connects BORED and LAB -->

    <!-- L (1086..1254) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M1086 102h74v316.592h-74z" />
      <path class="logo__shape logo__shape--x" d="M1086 334.592h168v84h-168z" />
    </g>

    <!-- A (1276..1476) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M1336 102h80l-64 316.592h-76z" />
      <path class="logo__shape logo__shape--xy" d="M1336 102h80l60 316.592h-76z" />
    </g>

    <!-- B (1498..1684) -->
    <g class="logo__letter">
      <path class="logo__shape logo__shape--xy" d="M1498 102h74v316.592h-74z" />
      <path class="logo__shape logo__shape--x" d="M1498 102h174v84h-174z" />
      <path class="logo__shape logo__shape--x" d="M1498 334.592h174v84h-174z" />
      <path class="logo__shape logo__shape--y" d="M1610 102h74v113.276h-74z" />
      <path class="logo__shape logo__shape--y" d="M1610 305.316h74v113.276h-74z" />
    </g>
  </svg>
</template>
