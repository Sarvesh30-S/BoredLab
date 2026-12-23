<script setup lang="ts">
interface BoxDims {
  width: number
  height: number
}

const containerRef = ref<HTMLElement | null>(null)
const wrapperRef = ref<HTMLElement | null>(null)
const innerRef = ref<HTMLElement | null>(null)

const outerDims = ref<BoxDims>({ width: 0, height: 0 })
const cropDims = ref<BoxDims>({ width: 0, height: 0 })
const safeDims = ref<BoxDims>({ width: 0, height: 0 })

const measure = () => {
  if (containerRef.value) {
    const r = containerRef.value.getBoundingClientRect()
    outerDims.value = { width: Math.ceil(r.width), height: Math.ceil(r.height) }
  }
  if (wrapperRef.value) {
    const r = wrapperRef.value.getBoundingClientRect()
    cropDims.value = { width: Math.ceil(r.width), height: Math.ceil(r.height) }
  }
  if (innerRef.value) {
    const r = innerRef.value.getBoundingClientRect()
    safeDims.value = { width: Math.ceil(r.width), height: Math.ceil(r.height) }
  }
}

useWindowResize(measure)

onMounted(async () => {
  await nextTick()
  measure()
})
</script>

<template>
  <div ref="containerRef" class="field-guide" aria-hidden="true">
    <span class="field-guide__label field-guide__label--top-left p7 fw500 ttu">Overscan</span>
    <span class="field-guide__label field-guide__label--top-right p7 fw500 ttu">
      {{ outerDims.width }}&nbsp;<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 12 12" class="field-guide__x"><path d="M9.997 11.915 0 1.935 1.926 0l9.989 9.989zm-8.07 0L0 9.989 9.997 0l1.918 1.935z" /></svg>&nbsp;{{ outerDims.height }}
    </span>

    <div ref="wrapperRef" class="field-guide__wrapper">
      <span class="field-guide__label field-guide__label--top-left p7 fw500 ttu">Crop</span>
      <span class="field-guide__label field-guide__label--top-right p7 fw500 ttu">
        {{ cropDims.width }}&nbsp;<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 12 12" class="field-guide__x"><path d="M9.997 11.915 0 1.935 1.926 0l9.989 9.989zm-8.07 0L0 9.989 9.997 0l1.918 1.935z" /></svg>&nbsp;{{ cropDims.height }}
      </span>
      <span class="field-guide__label field-guide__label--bot-right p7 fw500 ttu">100%</span>
      <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 19 19" class="field-guide__wrapper-svg">
        <path
          fill-rule="evenodd"
          d="M12.65 0H0v12.65h2.92V4.984l10.098 10.099H5.352v2.919h10.586l.058.059.06-.06h1.946v-1.945l.059-.06-.06-.058V5.352h-2.919v7.666L4.983 2.92h7.667z"
          clip-rule="evenodd"
        />
      </svg>
      <span class="field-guide__label field-guide__label--top-left-outer p7 fw500 ttu">[ 16:9 ]</span>
      <span class="field-guide__crosshair" />
      <span class="field-guide__bars field-guide__bars--hor" />
      <span class="field-guide__bars field-guide__bars--vert" />
    </div>

    <div ref="innerRef" class="field-guide__inner">
      <span class="field-guide__label field-guide__label--top-left p7 fw500 ttu">Action Safe</span>
      <span class="field-guide__label field-guide__label--top-right p7 fw500 ttu">
        {{ safeDims.width }}&nbsp;<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 12 12" class="field-guide__x"><path d="M9.997 11.915 0 1.935 1.926 0l9.989 9.989zm-8.07 0L0 9.989 9.997 0l1.918 1.935z" /></svg>&nbsp;{{ safeDims.height }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.field-guide {
  border: 0.1rem dashed var(--c-ink);
  bottom: 0.8rem;
  color: var(--c-ink);
  left: 0.8rem;
  pointer-events: none;
  position: absolute;
  right: 0.8rem;
  top: var(--card-top, 24%);
}

@media (min-width: 1024px) {
  .field-guide {
    border: 0.15rem dashed var(--c-ink);
    bottom: 0.46296vw;
    left: 0.46296vw;
    right: 0.46296vw;
    /* The title above is sized in vw, so never start before its descenders end. */
    top: max(16%, 12.9vw);
  }
}

.field-guide__wrapper {
  border: 0.1rem solid var(--c-ink);
  bottom: 4.2rem;
  left: 4.2rem;
  position: absolute;
  right: 4.2rem;
  top: 4.2rem;
}

@media (min-width: 1024px) {
  .field-guide__wrapper {
    border-width: 0.15rem;
    bottom: 3.47222vw;
    left: 3.47222vw;
    right: 3.47222vw;
    top: 3.47222vw;
  }
}

.field-guide__wrapper-svg {
  height: 0.8rem;
  left: -1.6rem;
  position: absolute;
  top: -1.4rem;
  width: 0.8rem;
}

@media (min-width: 1024px) {
  .field-guide__wrapper-svg {
    height: 0.46296vw;
    left: -0.81019vw;
    top: -0.92593vw;
    width: 0.46296vw;
  }
}

.field-guide__inner {
  border: 0.1rem dashed var(--c-ink);
  bottom: 6.8rem;
  left: 7.8rem;
  position: absolute;
  right: 7.8rem;
  top: 6.8rem;
}

@media (min-width: 1024px) {
  .field-guide__inner {
    border-width: 0.15rem;
    bottom: 5.09259vw;
    left: 5.6713vw;
    right: 5.6713vw;
    top: 5.09259vw;
  }
}

.field-guide__label {
  align-items: center;
  display: flex;
  position: absolute;
}

.field-guide__label--top-left {
  left: 0.4rem;
  top: 0.2rem;
}

@media (min-width: 1024px) {
  .field-guide__label--top-left {
    left: 0.46296vw;
    top: 0.23148vw;
  }
}

.field-guide__label--top-right {
  right: 0.4rem;
  top: 0.2rem;
}

@media (min-width: 1024px) {
  .field-guide__label--top-right {
    right: 0.46296vw;
    top: 0.23148vw;
  }
}

.field-guide__label--top-left-outer {
  bottom: calc(100% + 0.4rem);
  left: -0.3rem;
}

@media (min-width: 1024px) {
  .field-guide__label--top-left-outer {
    bottom: calc(100% + 0.34722vw);
    left: -0.17361vw;
  }
}

.field-guide__label--bot-right {
  bottom: 0.4rem;
  right: 0.4rem;
}

@media (min-width: 1024px) {
  .field-guide__label--bot-right {
    bottom: 0.23148vw;
    right: 0.46296vw;
  }
}

.field-guide__crosshair {
  height: 1.4rem;
  left: 50%;
  margin-left: -0.7rem;
  margin-top: -0.7rem;
  position: absolute;
  top: 50%;
  width: 1.4rem;
}

@media (min-width: 1024px) {
  .field-guide__crosshair {
    height: 1.8rem;
    margin-left: -0.9rem;
    margin-top: -0.9rem;
    width: 1.8rem;
  }
}

.field-guide__crosshair::before,
.field-guide__crosshair::after {
  background-color: currentColor;
  content: '';
  position: absolute;
}

.field-guide__crosshair::before {
  bottom: 0;
  left: calc(50% - 0.05rem);
  top: 0;
  width: 0.1rem;
}

@media (min-width: 1024px) {
  .field-guide__crosshair::before {
    left: calc(50% - 0.075rem);
    width: 0.15rem;
  }
}

.field-guide__crosshair::after {
  height: 0.1rem;
  left: 0;
  right: 0;
  top: calc(50% - 0.05rem);
}

@media (min-width: 1024px) {
  .field-guide__crosshair::after {
    height: 0.15rem;
    top: calc(50% - 0.075rem);
  }
}

.field-guide__bars {
  inset: 0;
  position: absolute;
}

.field-guide__bars--hor::before,
.field-guide__bars--hor::after {
  background-color: currentColor;
  content: '';
  height: 0.1rem;
  position: absolute;
  top: 50%;
  width: 1.8rem;
}

@media (min-width: 1024px) {
  .field-guide__bars--hor::before,
  .field-guide__bars--hor::after {
    height: 0.15rem;
    width: 2rem;
  }
}

.field-guide__bars--hor::before {
  left: 100%;
}

.field-guide__bars--hor::after {
  right: 100%;
}

.field-guide__bars--vert::before,
.field-guide__bars--vert::after {
  background-color: currentColor;
  content: '';
  height: 1.8rem;
  left: 50%;
  position: absolute;
  width: 0.1rem;
}

@media (min-width: 1024px) {
  .field-guide__bars--vert::before,
  .field-guide__bars--vert::after {
    height: 2rem;
    width: 0.15rem;
  }
}

.field-guide__bars--vert::before {
  bottom: 100%;
}

.field-guide__bars--vert::after {
  top: 100%;
}

.field-guide__x {
  height: 0.6rem;
  width: 0.6rem;
}

@media (min-width: 1024px) {
  .field-guide__x {
    height: 0.34722vw;
    width: 0.34722vw;
  }
}
</style>
