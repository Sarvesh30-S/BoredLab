<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    text: string
    accentColor?: string
    triggerOnScroll?: boolean
    fontSize?: number
    stagger?: number
  }>(),
  {
    accentColor: '#fec52d',
    triggerOnScroll: true,
    fontSize: 96,
    stagger: 0.045,
  },
)

const rootRef = ref<HTMLElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)
const measureRef = ref<SVGTextElement | null>(null)

const { reducedMotion } = useReducedMotion()
const nuxtApp = useNuxtApp()

interface GlyphItem {
  char: string
  x: number
  y: number
  w: number
  strokeRef?: SVGTextElement | null
  glowRef?: SVGTextElement | null
  waveRef?: SVGPathElement | null
}

const glyphs = ref<GlyphItem[]>([])
const viewBox = ref(`0 0 800 ${Math.round(props.fontSize * 1.25)}`)
const baselineY = ref(Math.round(props.fontSize * 0.92))
const glyphHeight = ref(Math.round(props.fontSize * 1.25))
const isReady = ref(false)
const isSettled = ref(false)
const uid = useId()

let tl: gsap.core.Timeline | null = null
let observer: IntersectionObserver | null = null

const measureGlyphs = async () => {
  if (!import.meta.client) return
  await document.fonts?.ready.catch(() => {})
  const measureEl = measureRef.value
  if (!measureEl) return

  const bbox = measureEl.getBBox()
  const padX = Math.max(8, props.fontSize * 0.08)
  const padY = Math.max(10, props.fontSize * 0.14)
  const totalW = Math.max(100, Math.ceil(bbox.width + padX * 2))
  const totalH = Math.max(40, Math.ceil(bbox.height + padY * 2))
  const yBase = Math.round(-bbox.y + padY)

  baselineY.value = yBase
  glyphHeight.value = totalH
  viewBox.value = `0 0 ${totalW} ${totalH}`

  const chars = Array.from(props.text)
  const items: GlyphItem[] = []
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!
    let x = padX
    let w = props.fontSize * 0.55
    try {
      const start = measureEl.getStartPositionOfChar(i)
      const end = measureEl.getEndPositionOfChar(i)
      x = start.x - bbox.x + padX
      w = Math.max(4, end.x - start.x)
    } catch {
      // Fallback for whitespace or unmeasured glyph
    }
    items.push({ char: ch, x, y: yBase, w })
  }

  glyphs.value = items
  isReady.value = true
}

const buildWavePath = (x: number, w: number, h: number) => {
  const amp = Math.max(3, props.fontSize * 0.045)
  const pad = Math.max(8, w * 0.25)
  const x0 = x - pad
  const span = w + pad * 2
  const seg = span / 4
  return [
    `M ${x0} ${amp}`,
    `Q ${x0 + seg * 0.5} 0 ${x0 + seg} ${amp}`,
    `T ${x0 + seg * 2} ${amp}`,
    `T ${x0 + seg * 3} ${amp}`,
    `T ${x0 + span} ${amp}`,
    `L ${x0 + span} ${h + amp * 4}`,
    `L ${x0} ${h + amp * 4} Z`,
  ].join(' ')
}

const playAnimation = () => {
  if (reducedMotion.value) {
    isSettled.value = true
    return
  }

  const gsap = nuxtApp.$gsap as typeof import('gsap').default | undefined
  if (!gsap || !glyphs.value.length) {
    isSettled.value = true
    return
  }

  tl?.kill()
  const master = gsap.timeline({
    onComplete: () => {
      isSettled.value = true
    },
  })
  tl = master

  const dashLen = Math.round(props.fontSize * 4.6)
  const tipLen = Math.max(18, Math.round(props.fontSize * 0.34))
  const h = glyphHeight.value

  glyphs.value.forEach((g, idx) => {
    if (g.char.trim() === '') return
    const startAt = idx * props.stagger

    if (g.strokeRef) {
      gsap.set(g.strokeRef, { strokeDasharray: dashLen, strokeDashoffset: dashLen, opacity: 1 })
      master.to(
        g.strokeRef,
        {
          strokeDashoffset: 0,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        startAt,
      )
    }

    if (g.glowRef) {
      gsap.set(g.glowRef, {
        strokeDasharray: `${tipLen} ${dashLen}`,
        strokeDashoffset: tipLen,
        opacity: 1,
      })
      master.to(
        g.glowRef,
        {
          strokeDashoffset: -dashLen,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        startAt,
      )
      master.to(
        g.glowRef,
        {
          opacity: 0,
          duration: 0.18,
          ease: 'power1.out',
        },
        startAt + 0.44,
      )
    }

    if (g.waveRef) {
      gsap.set(g.waveRef, { y: h + 16 })
      master.to(
        g.waveRef,
        {
          y: -12,
          duration: 0.62,
          ease: 'power2.out',
        },
        startAt + 0.38,
      )
    }
  })
}

onMounted(async () => {
  if (!import.meta.client) return
  await measureGlyphs()
  await nextTick()

  if (reducedMotion.value) {
    isSettled.value = true
    return
  }

  if (!props.triggerOnScroll || !rootRef.value) {
    playAnimation()
    return
  }

  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        observer?.disconnect()
        observer = null
        playAnimation()
      }
    },
    { threshold: 0.2 },
  )
  observer.observe(rootRef.value)
})

onBeforeUnmount(() => {
  tl?.kill()
  tl = null
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <div ref="rootRef" class="hero-slogan" :aria-label="text">
    <svg
      ref="svgRef"
      class="hero-slogan__svg"
      :viewBox="viewBox"
      preserveAspectRatio="xMinYMid meet"
      role="img"
      :aria-label="text"
    >
      <defs>
        <filter :id="`slogan-glow-${uid}`" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <clipPath
          v-for="(g, i) in glyphs"
          :id="`slogan-clip-${uid}-${i}`"
          :key="`clip-${i}`"
        >
          <path
            :ref="(el) => { if (g) g.waveRef = el as SVGPathElement | null }"
            :d="buildWavePath(g.x, g.w, glyphHeight)"
          />
        </clipPath>
      </defs>

      <!-- Hidden measurement text preserving exact native kerning -->
      <text
        ref="measureRef"
        x="0"
        :y="baselineY"
        class="hero-slogan__text hero-slogan__measure"
        :style="{ fontSize: `${fontSize}px` }"
        aria-hidden="true"
      >
        {{ text }}
      </text>

      <!-- Per-glyph sequential stroke draw + yellow pen-tip glow + bottom-up liquid fill -->
      <template v-if="isReady && !isSettled">
        <g v-for="(g, i) in glyphs" :key="`g-${i}`" aria-hidden="true">
          <text
            v-if="g.char.trim()"
            :ref="(el) => { if (g) g.strokeRef = el as SVGTextElement | null }"
            :x="g.x"
            :y="g.y"
            class="hero-slogan__text hero-slogan__outline"
            :style="{ fontSize: `${fontSize}px` }"
          >
            {{ g.char }}
          </text>

          <text
            v-if="g.char.trim()"
            :ref="(el) => { if (g) g.glowRef = el as SVGTextElement | null }"
            :x="g.x"
            :y="g.y"
            class="hero-slogan__text hero-slogan__glow"
            :stroke="accentColor"
            :filter="`url(#slogan-glow-${uid})`"
            :style="{ fontSize: `${fontSize}px` }"
          >
            {{ g.char }}
          </text>

          <text
            v-if="g.char.trim()"
            :x="g.x"
            :y="g.y"
            class="hero-slogan__text hero-slogan__fill"
            :clip-path="`url(#slogan-clip-${uid}-${i})`"
            :style="{ fontSize: `${fontSize}px` }"
          >
            {{ g.char }}
          </text>
        </g>
      </template>

      <!-- Final settled static state (zero jitter, zero hover effect) -->
      <g v-if="isSettled">
        <text
          v-for="(g, i) in glyphs"
          :key="`s-${i}`"
          :x="g.x"
          :y="g.y"
          class="hero-slogan__text hero-slogan__fill"
          :style="{ fontSize: `${fontSize}px` }"
        >
          {{ g.char }}
        </text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.hero-slogan {
  display: block;
  max-width: 100%;
  width: 100%;
}

.hero-slogan__svg {
  display: block;
  height: auto;
  overflow: visible;
  width: 100%;
}

.hero-slogan__text {
  font-family: var(--font-sans);
  font-weight: 800;
  letter-spacing: -0.04em;
  shape-rendering: geometricPrecision;
  text-rendering: geometricPrecision;
}

.hero-slogan__measure {
  fill: transparent;
  opacity: 0;
  pointer-events: none;
  stroke: none;
}

.hero-slogan__outline {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5px;
}

.hero-slogan__glow {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2.6px;
}

.hero-slogan__fill {
  fill: currentColor;
  stroke: none;
}
</style>
