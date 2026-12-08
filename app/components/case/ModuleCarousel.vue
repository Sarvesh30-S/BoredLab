<script setup lang="ts">
import type { ProjectModuleFrame } from '~/data/projects'

const props = defineProps<{
  frames: ProjectModuleFrame[]
}>()

const activeIdx = ref(0)

const selectFrame = (idx: number) => {
  activeIdx.value = idx
}

const nextFrame = () => {
  if (!props.frames.length) return
  activeIdx.value = (activeIdx.value + 1) % props.frames.length
}

const fanAngles = [-8, -2, 4, 10]
</script>

<template>
  <section class="module-carousel gutters">
    <div class="module-carousel__main">
      <figure
        class="module-carousel__fig"
        role="button"
        tabindex="0"
        aria-label="Next frame"
        @click="nextFrame"
        @keydown.enter="nextFrame"
      >
        <MediaSlot
          v-if="frames[activeIdx]"
          :slot-id="frames[activeIdx]!.slotId"
          :is-fit="false"
        />
      </figure>

      <div class="module-carousel-nav">
        <button
          v-for="(frame, idx) in frames"
          :key="frame.slotId"
          type="button"
          class="module-carousel-nav__nav-btn p1 ttu fw440"
          :class="{ 'is-active': activeIdx === idx }"
          @click="selectFrame(idx)"
        >
          <span class="module-carousel-nav__caption">{{ frame.caption }}</span>
          <span v-if="activeIdx === idx" class="module-carousel-nav__marker" aria-hidden="true">&#9664;</span>
        </button>
      </div>
    </div>

    <aside class="module-carousel-aside" aria-label="Frame thumbnails">
      <button
        v-for="(frame, idx) in frames"
        :key="`thumb-${frame.slotId}`"
        type="button"
        class="module-carousel-aside__btn"
        :class="{ 'is-active': activeIdx === idx }"
        :style="{
          transform: `rotate(${fanAngles[idx % fanAngles.length]}deg) translateY(${idx * 10}px)`,
          zIndex: activeIdx === idx ? 10 : idx + 1,
        }"
        :aria-label="`Show carousel item #${idx}`"
        @click="selectFrame(idx)"
      >
        <MediaSlot :slot-id="frame.slotId" :is-fit="false" />
      </button>
    </aside>
  </section>
</template>

<style scoped>
.module-carousel {
  display: grid;
  gap: 2.4rem 0.8rem;
  /* minmax(0, …) so long captions cannot widen the column past the screen */
  grid-template-columns: minmax(0, 1fr);
  padding-bottom: 10rem;
}

@media (min-width: 1024px) {
  .module-carousel {
    align-items: end;
    gap: 0 0.46296vw;
    grid-template-columns: 77% 1fr;
    padding-bottom: 12.26852vw;
  }
}

.module-carousel__fig {
  cursor: pointer;
  margin-bottom: 0.8rem;
  overflow: hidden;
  width: 100%;
}

.module-carousel-nav {
  display: flex;
  flex-direction: column;
}

.module-carousel-nav__nav-btn {
  align-items: center;
  border-top: 1px solid rgba(11, 11, 11, 0.14);
  color: var(--c-ink);
  display: flex;
  justify-content: space-between;
  padding: 0.9rem 0.8rem;
  text-align: left;
  transition: background-color 0.3s var(--ease-expo-out), color 0.3s var(--ease-expo-out);
  width: 100%;
}

@media (min-width: 1024px) {
  .module-carousel-nav__nav-btn {
    padding: 0.69444vw 0.46296vw;
  }
}

.module-carousel-nav__nav-btn.is-active {
  background-color: var(--c-signal);
  color: var(--c-paper);
}

/* Captions are long file paths with no spaces: keep each row to one line and
   truncate instead of pushing the row off-screen on phones. */
.module-carousel-nav__caption {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 767px) {
  .module-carousel-nav__nav-btn.p1 {
    font-size: 1.6rem;
    min-height: 4.4rem;
  }
}

.module-carousel-nav__marker {
  flex-shrink: 0;
  margin-left: 0.8rem;
  font-size: 0.7em;
}

.module-carousel-aside {
  display: none;
}

@media (min-width: 1024px) {
  .module-carousel-aside {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    padding: 0 2.2vw 2vw 1.8vw;
    position: relative;
  }
}

.module-carousel-aside__btn {
  border: 1px solid rgba(11, 11, 11, 0.2);
  margin: 0 auto;
  overflow: hidden;
  transition: transform 0.4s var(--ease-expo-out), border-color 0.3s;
  width: 72%;
}

.module-carousel-aside__btn.is-active {
  border-color: var(--c-signal);
}
</style>
