<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    as?: string | object
    strength?: number
  }>(),
  {
    as: 'button',
    strength: 0.35,
  },
)

const elRef = ref<HTMLElement | { $el?: HTMLElement } | null>(null)
const nuxtApp = useNuxtApp()

let cleanup: (() => void) | null = null

onMounted(() => {
  if (!import.meta.client) return
  const gsap = nuxtApp.$gsap as typeof import('gsap').default | undefined
  const raw = elRef.value
  const el = raw instanceof HTMLElement ? raw : raw?.$el
  if (!gsap || !(el instanceof HTMLElement)) return
  if (window.matchMedia('(hover: none)').matches) return

  const ctx = gsap.context(() => {
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      gsap.to(el, {
        x: x * props.strength,
        y: y * props.strength,
        rotationX: -y * 0.12,
        rotationY: x * 0.12,
        scale: 1.04,
        ease: 'power2.out',
        duration: 0.4,
      })
    }

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        rotationX: 0,
        rotationY: 0,
        scale: 1,
        ease: 'elastic.out(1, 0.35)',
        duration: 1.1,
      })
    }

    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, el)

  cleanup = () => ctx.revert()
})

onUnmounted(() => {
  cleanup?.()
  cleanup = null
})
</script>

<template>
  <component :is="as" ref="elRef" class="magnetic-btn">
    <slot />
  </component>
</template>

<style scoped>
.magnetic-btn {
  cursor: pointer;
  transform-style: preserve-3d;
  will-change: transform;
}
</style>
