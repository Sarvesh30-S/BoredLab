<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error?.statusCode === 404)

useHead({ title: () => (is404.value ? 'Not found | The Bored Lab' : 'Error | The Bored Lab') })

const goHome = () => clearError({ redirect: '/' })
</script>

<template>
  <main class="error gutters">
    <p class="section-title p7 ttu fw440">/ {{ is404 ? 'Lost in the edit' : 'Something broke' }}</p>
    <h1 class="h1">{{ error?.statusCode ?? 500 }}</h1>
    <p class="error__copy h4">
      {{ is404 ? 'This page didn’t make the final cut.' : 'Something went wrong on our end.' }}
    </p>
    <button type="button" class="error__btn" @click="goHome">
      <ArrowLink label="Back to home" />
    </button>
  </main>
</template>

<style scoped>
.error {
  background-color: var(--c-signal);
  color: var(--c-paper);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 100dvh;
  padding-bottom: 2.4rem;
}

@media (min-width: 1024px) {
  .error {
    padding-bottom: 1.85185vw;
  }
}

.section-title {
  padding-bottom: 1.6rem;
}

.error__copy {
  padding: 2.4rem 0 4rem;
}

@media (min-width: 1024px) {
  .error__copy {
    padding: 1.85185vw 0 3.7037vw;
  }
}

.error__btn {
  align-self: flex-start;
  color: currentColor;
}
</style>
