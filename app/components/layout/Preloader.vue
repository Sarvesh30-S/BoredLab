<script setup lang="ts">
import type gsapType from 'gsap'

const props = withDefaults(
  defineProps<{
    isHome?: boolean
  }>(),
  {
    isHome: true,
  },
)

const containerRef = ref<HTMLElement | null>(null)
const fpsWrapperRef = ref<HTMLElement | null>(null)
const fpsCountRef = ref<HTMLElement | null>(null)
const fpsSlashRef = ref<HTMLElement | null>(null)
const fpsTotalRef = ref<HTMLElement | null>(null)
const fpsLabelRef = ref<HTMLElement | null>(null)
const wrapperRef = ref<HTMLElement | null>(null)

const fpsCount = ref('00')
const fpsTotal = ref(24)
const isFinished = ref(false)

const nuxtApp = useNuxtApp()
const { start: startLenis, stop: stopLenis } = useLenis()
const { reducedMotion } = useReducedMotion()
const { markHeroVisible, markDone } = usePreloader()

let tl: gsap.core.Timeline | null = null
let countTween: gsap.core.Tween | null = null
let doneCall: gsap.core.Tween | null = null

const handoffToHero = () => {
  const gsap = nuxtApp.$gsap as typeof gsapType | undefined
  markHeroVisible()

  if (props.isHome && wrapperRef.value) {
    const heroWrapper = document.body.querySelector('.home-hero__wrapper')
    if (heroWrapper) {
      heroWrapper.appendChild(wrapperRef.value)
    }
    isFinished.value = true
  } else if (containerRef.value && gsap) {
    gsap.to(containerRef.value, {
      yPercent: -125,
      xPercent: 10,
      rotate: 15,
      transformOrigin: 'top right',
      duration: 0.8,
      delay: 0.2,
      ease: 'pageOut',
      onComplete: () => {
        isFinished.value = true
      },
    })
  } else {
    isFinished.value = true
  }

  startLenis()

  if (gsap) {
    doneCall = gsap.delayedCall(0.5, () => {
      markDone()
    })
  } else {
    markDone()
  }
}

onMounted(async () => {
  await nextTick()
  const gsap = nuxtApp.$gsap as typeof gsapType | undefined

  stopLenis()

  if (reducedMotion.value || !gsap || !wrapperRef.value) {
    fpsCount.value = '24'
    if (wrapperRef.value) wrapperRef.value.style.opacity = '1'
    handoffToHero()
    return
  }

  const counterObj = { value: 0 }
  const lineEl = wrapperRef.value.querySelector('.logo__line')
  const xyShapes = [...wrapperRef.value.querySelectorAll('.logo__shape--xy')]
  const xShapes = [...wrapperRef.value.querySelectorAll('.logo__shape--x')]
  const yShapes = [...wrapperRef.value.querySelectorAll('.logo__shape--y')]
  const letterGroups = [...wrapperRef.value.querySelectorAll('.logo__letter')]
  const groupedShapes = letterGroups.map((group) => [...group.querySelectorAll('.logo__shape')])

  gsap.set(letterGroups, { opacity: 0 })
  gsap.set(xyShapes, { transformOrigin: 'center', scale: 3 })
  gsap.set(yShapes, { transformOrigin: 'center', scaleY: 3 })
  gsap.set(xShapes, { transformOrigin: 'center', scaleX: 5 })
  if (lineEl) {
    gsap.set(lineEl, { transformOrigin: 'left', scaleX: 0 })
  }

  countTween = gsap.to(counterObj, {
    value: fpsTotal.value,
    duration: 3,
    ease: 'expo.inOut',
    delay: 0.8,
    onUpdate: () => {
      fpsCount.value = Math.round(counterObj.value).toString().padStart(2, '0')
    },
  })

  tl = gsap.timeline({
    delay: 0.5,
    onComplete: handoffToHero,
  })

  if (fpsCountRef.value) tl.blinkIn(fpsCountRef.value, 0)
  if (fpsSlashRef.value) tl.blinkIn(fpsSlashRef.value, 0.12)
  if (fpsTotalRef.value) tl.blinkIn(fpsTotalRef.value, 0.24)
  if (fpsLabelRef.value) tl.blinkIn(fpsLabelRef.value, 0.36)

  tl.set(wrapperRef.value, { opacity: 1 }, 0)

  if (lineEl) {
    tl.to(lineEl, { scaleX: 1, duration: 1.2, ease: 'power1.out' }, 0)
    tl.to(lineEl, { scaleY: 3.6, duration: 0.35, ease: 'expo.inOut' }, 1.18)
    tl.set(lineEl, { scaleX: 1, scaleY: 1 }, 1.53)
  }

  tl.set(letterGroups, { opacity: 1 }, 1.53)

  groupedShapes.forEach((shapes, idx) => {
    tl!.to(
      shapes,
      {
        scaleX: 1,
        scaleY: 1,
        duration: 1,
        ease: 'power4.out',
      },
      1.53 + idx * 0.01,
    )
  })

  if (fpsWrapperRef.value) tl.blinkOut(fpsWrapperRef.value, 2.8)
})

onUnmounted(() => {
  tl?.kill()
  countTween?.kill()
  doneCall?.kill()
})
</script>

<template>
  <div
    v-if="!isFinished"
    ref="containerRef"
    class="preloader"
    :class="{ 'preloader--home': isHome }"
    aria-hidden="true"
  >
    <div ref="fpsWrapperRef" class="preloader__fps h1 slash-light">
      <span ref="fpsCountRef" class="preloader__fps-label">{{ fpsCount }}</span>
      <i ref="fpsSlashRef" class="preloader__fps-label">/</i>
      <span ref="fpsTotalRef" class="preloader__fps-label">{{ fpsTotal }}</span>
      <span ref="fpsLabelRef" class="preloader__fps-label">&nbsp;fps</span>
    </div>

    <div ref="wrapperRef" class="preloader__wrapper">
      <Wordmark class="preloader__logo" />
    </div>
  </div>
</template>

<style scoped>
.preloader {
  background-color: var(--c-signal);
  color: var(--c-mist);
  display: flex;
  inset: 0;
  padding: 0.8rem;
  position: fixed;
  z-index: var(--z-preloader);
}

@media (min-width: 1024px) {
  .preloader {
    padding: 0.46296vw;
  }
}

.preloader--home {
  background-color: transparent;
}

@media (min-width: 1024px) {
  .preloader--home {
    padding: 0 1.27315vw 1.27315vw;
  }
}

.preloader__fps {
  display: flex;
  font-variant-numeric: tabular-nums;
  left: 0.46296vw;
  position: absolute;
  top: 4rem;
  white-space: nowrap;
}

@media (min-width: 1024px) {
  .preloader__fps {
    top: 3.00926vw;
  }
}

.preloader__fps-label {
  opacity: 0;
}

.preloader__wrapper {
  margin-top: auto;
  opacity: 0;
  position: relative;
  width: 100%;
}

.preloader__logo {
  height: auto;
  width: 100%;
}
</style>
