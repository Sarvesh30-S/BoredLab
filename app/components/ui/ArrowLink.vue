<script setup lang="ts">
withDefaults(
  defineProps<{
    to?: string
    label: string
    count?: number | string
    fullLength?: boolean
  }>(),
  {
    to: undefined,
    count: undefined,
    fullLength: false,
  },
)
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    class="arrow-link p1 fw440"
    :class="{ 'arrow-link--full-length': fullLength }"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      viewBox="0 0 22 19"
      class="arrow-link__svg arrow-link__svg--clone"
      aria-hidden="true"
    >
      <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
    </svg>
    <span class="arrow-link__label">
      {{ label }}
      <sup v-if="count !== undefined" class="arrow-link__count">[ {{ count }} ]</sup>
    </span>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      viewBox="0 0 22 19"
      class="arrow-link__svg arrow-link__svg--main"
      aria-hidden="true"
    >
      <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
    </svg>
  </NuxtLink>
  <span
    v-else
    class="arrow-link p1 fw440"
    :class="{ 'arrow-link--full-length': fullLength }"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      viewBox="0 0 22 19"
      class="arrow-link__svg arrow-link__svg--clone"
      aria-hidden="true"
    >
      <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
    </svg>
    <span class="arrow-link__label">
      {{ label }}
      <sup v-if="count !== undefined" class="arrow-link__count">[ {{ count }} ]</sup>
    </span>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      viewBox="0 0 22 19"
      class="arrow-link__svg arrow-link__svg--main"
      aria-hidden="true"
    >
      <path d="m10.392 16.88 7.232-7.264-7.264-7.232 1.696-1.76 8.992 8.992-8.96 8.992zM.568 8.304h18.4v2.656H.568z" />
    </svg>
  </span>
</template>

<style scoped>
.arrow-link {
  align-items: center;
  color: currentColor;
  cursor: pointer;
  display: flex;
  position: relative;
}

.arrow-link::after {
  background-color: currentColor;
  bottom: -0.4rem;
  content: '';
  height: 0.1rem;
  left: 0;
  position: absolute;
  width: 100%;
}

@media (min-width: 1024px) {
  .arrow-link::after {
    bottom: -0.23148vw;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .arrow-link::after {
    transform-origin: left;
    transition: transform 0.8s var(--ease-expo-out);
  }
}

@media (hover: hover) and (min-width: 1024px) {
  .arrow-link:hover::after {
    transform: scaleX(0);
    transform-origin: right;
  }

  .arrow-link:hover .arrow-link__label {
    transform: translate(2.5463vw);
  }

  .arrow-link:hover .arrow-link__svg--main {
    transform: translate(100%);
  }

  .arrow-link:hover .arrow-link__svg--clone {
    opacity: 1;
    transform: translate(0);
  }
}

.arrow-link__svg {
  height: 1.8rem;
  width: 2rem;
}

@media (min-width: 1024px) {
  .arrow-link__svg {
    height: 1.04167vw;
    width: 1.15741vw;
  }
}

@media (max-width: 1023px) {
  .arrow-link--full-length .arrow-link__svg {
    margin-left: auto;
  }
}

.arrow-link__svg--main {
  margin-left: 3.2rem;
}

@media (min-width: 1024px) {
  .arrow-link__svg--main {
    margin-left: 1.50463vw;
  }
}

.arrow-link__svg--clone {
  display: none;
}

@media (hover: hover) and (min-width: 1024px) {
  .arrow-link__svg--clone {
    display: flex;
    left: 0;
    margin-top: -0.52083vw;
    opacity: 0;
    position: absolute;
    top: 50%;
    transform: translate(-100%);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .arrow-link__svg {
    transition: transform 0.8s var(--ease-expo-out), opacity 0.4s var(--ease-expo-out);
  }
}

.arrow-link__label {
  display: flex;
  position: relative;
}

@media (prefers-reduced-motion: no-preference) {
  .arrow-link__label {
    transition: transform 0.8s var(--ease-expo-out);
  }
}

.arrow-link__count {
  font-size: 1.1rem;
  font-weight: 440;
  letter-spacing: -0.01em;
  line-height: 1.75;
  margin-left: 0.3rem;
  position: relative;
  top: -0.6rem;
}

@media (min-width: 1024px) {
  .arrow-link__count {
    margin-left: unset;
    position: absolute;
    right: -1.38889vw;
    top: 0;
  }
}

@media (min-width: 1600px) {
  .arrow-link__count {
    font-size: 0.46296vw;
  }
}
</style>
