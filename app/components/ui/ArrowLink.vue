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
    <span class="arrow-link__dot" aria-hidden="true" />
    <span class="arrow-link__label">
      <span class="arrow-link__roll" :data-label="label">
        <span class="arrow-link__text">{{ label }}</span>
      </span>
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
    <span class="arrow-link__dot" aria-hidden="true" />
    <span class="arrow-link__label">
      <span class="arrow-link__roll" :data-label="label">
        <span class="arrow-link__text">{{ label }}</span>
      </span>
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
    transition: transform 0.6s var(--ease-expo-out);
  }
}

.arrow-link__dot {
  background-color: var(--c-signal);
  border-radius: 50%;
  flex-shrink: 0;
  height: 0.7rem;
  left: 0;
  position: absolute;
  transform: scale(0);
  transition: transform 0.4s var(--ease-expo-out);
  width: 0.7rem;
}

@media (min-width: 1024px) {
  .arrow-link__dot {
    height: 0.55vw;
    width: 0.55vw;
  }
}

.arrow-link__roll {
  display: inline-block;
  overflow: hidden;
  position: relative;
  vertical-align: bottom;
}

.arrow-link__text {
  display: inline-block;
  transition: transform 0.45s var(--ease-expo-out);
}

.arrow-link__roll::after {
  content: attr(data-label);
  left: 0;
  position: absolute;
  top: 0;
  transform: translateY(108%);
  transition: transform 0.45s var(--ease-expo-out);
  white-space: nowrap;
}

@media (hover: hover) and (min-width: 1024px) {
  .arrow-link:hover::after,
  .arrow-link:focus-visible::after {
    transform: scaleX(0);
    transform-origin: right;
  }

  .arrow-link:hover .arrow-link__dot,
  .arrow-link:focus-visible .arrow-link__dot {
    transform: scale(1);
  }

  .arrow-link:hover .arrow-link__label,
  .arrow-link:focus-visible .arrow-link__label {
    transform: translateX(1.1vw);
  }

  .arrow-link:hover .arrow-link__text,
  .arrow-link:focus-visible .arrow-link__text {
    transform: translateY(-108%);
  }

  .arrow-link:hover .arrow-link__roll::after,
  .arrow-link:focus-visible .arrow-link__roll::after {
    transform: translateY(0);
  }

  .arrow-link:hover .arrow-link__svg--main,
  .arrow-link:focus-visible .arrow-link__svg--main {
    transform: translateX(0.35vw);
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
