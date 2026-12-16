<script setup lang="ts">
const sectionRef = ref<HTMLElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const isScaled = ref(false)

const { setTheme } = useHeaderTheme()

const onMouseDown = () => {
  isScaled.value = true
}

const onOpen = () => {
  isOpen.value = true
}

const onReset = () => {
  isOpen.value = false
  isScaled.value = false
}

useScrollTrigger(
  ({ ScrollTrigger }) => {
    if (!stageRef.value) return
    ScrollTrigger.create({
      trigger: stageRef.value,
      start: 'top top+=32',
      end: 'bottom top+=48',
      onEnter: () => setTheme('light'),
      onEnterBack: () => setTheme('light'),
      onLeave: () => {
        setTheme('dark')
        onReset()
      },
      onLeaveBack: () => {
        setTheme('dark')
        onReset()
      },
    })
  },
  { scope: sectionRef, runOnReducedMotion: true },
)
</script>

<template>
  <section
    ref="sectionRef"
    class="player-alt player-alt--forced-ar gutters"
    :class="{ 'player-alt--open': isOpen }"
  >
    <div ref="stageRef" class="player-alt__stage">
      <!-- Full showreel player layer underneath (mounted only when opened) -->
      <div v-if="isOpen" class="player-alt__video">
        <MediaSlot
          slot-id="VID-REEL-FULL"
          :autoplay="isOpen"
          :autoplay-in-view="false"
          :loop="false"
          :muted="false"
          :controls="isOpen"
        />
      </div>

      <!-- Ambient preview figure -->
      <figure class="player-alt__fig bg-loading">
        <MediaSlot
          slot-id="VID-REEL-PREVIEW"
          :autoplay="false"
          :autoplay-in-view="!isOpen"
          :loop="true"
          :muted="true"
        />
      </figure>

      <!-- Click trigger -->
      <button
        type="button"
        class="player-alt__btn"
        aria-label="Play showreel video"
        @mousedown="onMouseDown"
        @mouseup="isScaled = false"
        @mouseleave="isScaled = false"
        @click="onOpen"
      />

      <!-- Centred acetate box -->
      <div
        class="player-alt__content-wrapper acetate"
        :class="{ 'player-alt__content-wrapper--scaled': isScaled }"
        aria-hidden="true"
      />
      <div
        class="player-alt__content-wrapper player-alt__content-wrapper--content"
        :class="{ 'player-alt__content-wrapper--scaled': isScaled }"
      >
        <span class="player-alt__meta player-alt__meta--left p7 ttu fw440">SHOWREEL / 2026</span>
        <span class="player-alt__meta player-alt__meta--center p7 ttu fw440">01:26</span>
        <span class="player-alt__meta player-alt__meta--right p7 ttu fw440">&copy; MMXXVI</span>
        <h2 class="player-alt__title h2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 28"
            fill="currentColor"
            class="player-alt__title-svg"
            aria-hidden="true"
          >
            <path d="M0 0l24 14L0 28V0z" />
          </svg>
          Reel
        </h2>
      </div>
    </div>
  </section>
</template>

<style scoped>
.player-alt {
  background-color: transparent;
  overflow: hidden;
  padding-top: 12rem;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .player-alt {
    padding-top: 12.26852vw;
  }
}

/* Home variant (reference: player-alt--forced-ar): flush after the clients list. */
.player-alt--forced-ar {
  padding-top: 0;
}

.player-alt__stage {
  overflow: hidden;
  position: relative;
}

.player-alt__fig {
  aspect-ratio: 390 / 220;
  isolation: isolate;
  position: relative;
  z-index: 1;
}

@media (max-width: 767px) {
  .player-alt__fig {
    margin-left: -0.8rem;
    margin-right: -0.8rem;
  }

  /* Reference phone layout: the reel is a tall full-bleed portrait frame
     (390:783, ~753px on a 375px phone), the landscape reel cropped to fill. */
  .player-alt--forced-ar .player-alt__fig {
    aspect-ratio: 390 / 783;
  }
}

@media (min-width: 768px) {
  .player-alt__fig {
    aspect-ratio: 1712 / 964;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .player-alt__fig {
    transition: transform 1s var(--ease-expo-out) 0s;
  }
}

.player-alt--open .player-alt__fig {
  pointer-events: none;
  transform: translateY(-120%) rotate(-4deg);
}

@media (prefers-reduced-motion: no-preference) {
  .player-alt--open .player-alt__fig {
    transition: transform 1s var(--ease-launch) 0.4s;
  }
}

.player-alt__content-wrapper {
  aspect-ratio: 1 / 1;
  left: 50%;
  pointer-events: none;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 16.9rem;
  z-index: 2;
}

@media (max-width: 767px) {
  .player-alt--forced-ar .player-alt__content-wrapper {
    width: 30.3rem;
  }

  .player-alt--forced-ar .player-alt__title-svg {
    height: 4.4rem;
    width: 3.8rem;
  }
}

@media (min-width: 768px) {
  .player-alt__content-wrapper {
    width: 41.84028vw;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .player-alt__content-wrapper {
    transition: transform 0.6s var(--ease-expo-out) 0.3s;
  }
}

.player-alt__content-wrapper--content {
  align-content: center;
  color: var(--c-paper);
  display: flex;
  justify-content: center;
  z-index: 2;
}

.player-alt__content-wrapper--scaled {
  transform: translate(-50%, -50%) scale(0.95);
}

@media (prefers-reduced-motion: no-preference) {
  .player-alt__content-wrapper--scaled {
    transition-delay: 0s;
  }
}

.player-alt--open .player-alt__content-wrapper {
  pointer-events: none;
  transform: translate(-50%, -250%) scale(1) rotate(12deg);
}

@media (min-width: 1024px) {
  .player-alt--open .player-alt__content-wrapper {
    transform: translate(-50%, -200%) scale(1) rotate(12deg);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .player-alt--open .player-alt__content-wrapper {
    transition: transform 1.2s var(--ease-launch);
  }
}

.player-alt__title {
  align-items: center;
  color: currentColor;
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

@media (max-width: 767px) {
  .player-alt__title {
    font-size: 4rem;
  }
}

.player-alt__btn {
  inset: 0;
  position: absolute;
  z-index: 3;
}

.player-alt--open .player-alt__btn {
  pointer-events: none;
}

.player-alt__title-svg {
  height: 2.4rem;
  margin-right: 0.4rem;
  width: 2.7rem;
}

@media (min-width: 768px) {
  .player-alt__title-svg {
    height: 4.91898vw;
    margin-right: 1.09954vw;
    width: 4.28241vw;
  }
}

.player-alt__meta {
  position: absolute;
  top: 0.4rem;
}

@media (max-width: 767px) {
  .player-alt__meta {
    display: none;
  }
}

@media (min-width: 768px) {
  .player-alt__meta {
    top: 0.23148vw;
  }
}

.player-alt__meta--left {
  left: 0.4rem;
}

@media (min-width: 768px) {
  .player-alt__meta--left {
    left: 0.23148vw;
  }
}

.player-alt__meta--center {
  display: none;
}

@media (min-width: 768px) {
  .player-alt__meta--center {
    align-items: center;
    column-gap: 0.17361vw;
    display: flex;
    left: 50%;
    transform: translate(-50%);
  }
}

.player-alt__meta--right {
  right: 0.4rem;
}

@media (min-width: 768px) {
  .player-alt__meta--right {
    right: 0.23148vw;
  }
}

.player-alt__video {
  background-color: var(--c-ink);
  inset: 0;
  isolation: isolate;
  pointer-events: none;
  position: absolute;
  z-index: 0;
}

.player-alt--open .player-alt__video {
  pointer-events: all;
  z-index: 4;
}
</style>
