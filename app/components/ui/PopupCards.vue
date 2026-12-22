<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    tag?: string
    order?: 'left' | 'center' | 'random'
    angle?: number
    stagger?: number
    bounce?: number
    span?: number
    dim?: number
  }>(),
  {
    tag: 'div',
    order: 'left',
    angle: 82,
    stagger: 0.16,
    bounce: 0.5,
    span: 0.5,
    dim: 0.2,
  },
)

const hostRef = ref<HTMLElement | null>(null)

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

let cleanup: (() => void) | null = null

onMounted(() => {
  if (!import.meta.client || !hostRef.value) return
  const el = hostRef.value
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  interface CardState {
    el: HTMLElement
    top: number
    left: number
    w: number
    h: number
    delay: number
    side: number
    x: number
    v: number
    lx: number
    ly: number
  }

  let cards: CardState[] = []
  let raf = 0
  let then = performance.now()
  let pointer = { x: -1e4, y: -1e4 }
  let running = false
  let visible = true

  const measure = () => {
    const kids = [...el.children].filter(
      (c): c is HTMLElement => c instanceof HTMLElement && !c.hasAttribute('data-still'),
    )
    kids.forEach((k) => {
      k.style.transform = 'none'
    })
    const box = el.getBoundingClientRect()
    const rects = kids.map((k) => k.getBoundingClientRect())
    const xs = rects.map((r) => (r.left + r.width / 2 - box.left) / Math.max(1, box.width))
    const shuffled = kids.map((_, i) => ((i * 7 + 3) % kids.length) / Math.max(1, kids.length - 1))

    cards = kids.map((k, i) => {
      const old = cards.find((c) => c.el === k)
      const rank =
        props.order === 'center'
          ? Math.abs(xs[i]! - 0.5) * 2
          : props.order === 'random'
            ? shuffled[i]!
            : xs[i]!
      return {
        el: k,
        top: rects[i]!.top + window.scrollY,
        left: rects[i]!.left + window.scrollX,
        w: rects[i]!.width,
        h: rects[i]!.height,
        delay: rank,
        side: xs[i]! < 0.5 ? -1 : 1,
        x: old?.x ?? (reduced ? 1 : 0),
        v: old?.v ?? 0,
        lx: old?.lx ?? 0,
        ly: old?.ly ?? 0,
      }
    })

    kids.forEach((k) => {
      k.style.transformOrigin = '50% 100%'
      k.style.willChange = 'transform'
      k.style.backfaceVisibility = 'hidden'
    })
    el.style.perspective = `${Math.max(900, box.width * 1.2)}px`
  }

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    const { angle, stagger, bounce, span, dim } = props
    const vh = window.innerHeight
    const k = 150
    const c = 2 * Math.sqrt(k) * (1 - bounce * 0.62)
    let rise = 0
    let moving = false

    for (const card of cards) {
      const line = card.top + card.h * 0.3 - window.scrollY
      const raw = (vh - line) / (vh * span)
      const target = reduced ? 1 : clamp(raw * (1 + stagger * 2) - card.delay * stagger * 2)

      if (reduced) {
        card.x = 1
      } else {
        if (Math.abs(target - card.x) > 1e-3 || Math.abs(card.v) > 1e-3) moving = true
        for (let s = 0, n = Math.ceil(dt / 0.008); s < n; s++) {
          const h = dt / n
          card.v += (k * (target - card.x) - c * card.v) * h
          card.x += card.v * h
        }
      }

      const x = clamp(card.x, -0.1, 1.2)
      rise += clamp(x) / Math.max(1, cards.length)

      const left = card.left - window.scrollX
      const top = card.top - window.scrollY
      const over =
        x > 0.9 &&
        pointer.x > left &&
        pointer.x < left + card.w &&
        pointer.y > top &&
        pointer.y < top + card.h
      const nx = over ? ((pointer.x - left) / card.w) * 2 - 1 : 0
      const ny = over ? ((pointer.y - top) / card.h) * 2 - 1 : 0
      if (Math.abs(nx - card.lx) + Math.abs(ny - card.ly) > 1e-3) moving = true
      const e = 1 - Math.exp(-dt * 7)
      card.lx += (nx - card.lx) * e
      card.ly += (ny - card.ly) * e

      const lying = 1 - x
      const rx = angle * lying - card.ly * 5
      const ry = card.side * 10 * lying + card.lx * 6
      const rz = card.side * -3 * lying
      const ty = card.h * 0.35 * clamp(lying)
      card.el.style.transform = `translateY(${ty.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`
      card.el.style.filter = dim > 0 ? `brightness(${(1 - dim * (1 - clamp(x))).toFixed(3)})` : ''
    }

    el.style.setProperty('--rise', rise.toFixed(3))
    if (visible && moving && !reduced) {
      raf = requestAnimationFrame(frame)
    } else {
      running = false
    }
  }

  const wake = () => {
    if (running || !visible) return
    running = true
    then = performance.now()
    raf = requestAnimationFrame(frame)
  }

  const io = new IntersectionObserver(
    ([e]) => {
      visible = !!e?.isIntersecting
      wake()
    },
    { rootMargin: '200px' },
  )
  io.observe(el)

  window.addEventListener('scroll', wake, { passive: true })

  let timer = 0
  const ro = new ResizeObserver(() => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      measure()
      wake()
    }, 100)
  })
  ro.observe(el)

  measure()
  document.fonts?.ready.then(() => {
    measure()
    wake()
  })
  window.addEventListener('load', measure)
  wake()

  const onMove = (e: PointerEvent) => {
    pointer = { x: e.clientX, y: e.clientY }
    wake()
  }
  const onLeave = () => {
    pointer = { x: -1e4, y: -1e4 }
    wake()
  }
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerleave', onLeave)

  cleanup = () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    window.removeEventListener('scroll', wake)
    window.clearTimeout(timer)
    ro.disconnect()
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('load', measure)
  }
})

onBeforeUnmount(() => {
  cleanup?.()
  cleanup = null
})
</script>

<template>
  <component
    :is="tag"
    ref="hostRef"
    class="popup-cards"
    style="perspective-origin: 50% -40%; --rise: 0;"
  >
    <slot />
  </component>
</template>
