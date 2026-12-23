<script setup lang="ts">
/**
 * One real shot going through the studio: the line in the script, the
 * storyboard drawing, the finished frame. Scrolling wipes each into the next.
 */
const SB = '/media/work/eclipse-solaire/process'
const FILM = '/media/about'

const stages = [
  {
    word: 'Written.',
    copy: 'Every project begins with the story, the audience and the communication objective. Nothing is generated until the brief and the production scope are agreed.',
  },
  {
    word: 'Drawn.',
    copy: 'Concept scripting, visual world design and storyboards come first. Our films are designed before they are generated, scene by scene.',
  },
  {
    word: 'Filmed.',
    copy: 'Scene generation is only one step. Direction, post-production and finishing turn generated shots into a film with intent.',
  },
]

const pairs = [
  { sketch: `${SB}/sb-03b.jpg`, film: `${FILM}/cheek.jpg`, alt: 'First touch of colour' },
  { sketch: `${SB}/sb-07d.jpg`, film: `${FILM}/wall.jpg`, alt: 'The cat mural' },
  { sketch: `${SB}/sb-07b.jpg`, film: `${FILM}/car.jpg`, alt: 'The parked car' },
]

const rootRef = ref<HTMLElement | null>(null)
const sketchRef = ref<HTMLElement | null>(null)
const filmRef = ref<HTMLElement | null>(null)
const active = ref(0)

useScrollTrigger(
  ({ gsap }) => {
    if (!rootRef.value || !sketchRef.value || !filmRef.value) return
    const hidden = { '--wipe': '100%' }
    const shown = { '--wipe': '0%', ease: 'power1.inOut' }
    gsap
      .timeline({
        scrollTrigger: {
          trigger: rootRef.value,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.4,
          onUpdate: (self) => {
            active.value = self.progress < 0.3 ? 0 : self.progress < 0.68 ? 1 : 2
          },
        },
      })
      .fromTo(sketchRef.value, hidden, { ...shown, duration: 0.26 }, 0.16)
      .fromTo(filmRef.value, hidden, { ...shown, duration: 0.28 }, 0.54)
      .set({}, {}, 1)
  },
  { scope: rootRef },
)
</script>

<template>
  <section class="making">
    <div ref="rootRef" class="making__scroll">
      <div class="making__stage gutters">
        <p class="making__what">
          Follow one shot from our Eclipse Solaire sunscreen film, from script to screen.
        </p>
        <h2 class="making__words">
          <span
            v-for="(s, i) in stages"
            :key="s.word"
            class="making__word"
            :class="{ 'is-on': active >= i }"
          >{{ s.word }}</span>
        </h2>

        <div class="making__frame">
          <div class="making__layer making__script">
            <p class="making__scene">What the script says</p>
            <p class="making__text">
              Down a broad flight of painted steps: colour fills each riser behind her, from the
              top step down.
            </p>
          </div>
          <div ref="sketchRef" class="making__layer making__layer--wipe">
            <img :src="`${SB}/sb-07c.jpg`" alt="Storyboard drawing of a woman walking down painted steps" width="1024" height="572">
          </div>
          <div ref="filmRef" class="making__layer making__layer--wipe">
            <img :src="`${FILM}/steps.jpg`" alt="The finished shot: the same steps turning pink behind her" width="1600" height="900">
          </div>
        </div>

        <div class="making__copy">
          <p
            v-for="(s, i) in stages"
            :key="s.word"
            class="making__para"
            :class="{ 'is-on': active === i }"
          >{{ s.copy }}</p>
        </div>
      </div>
    </div>

    <div class="making__more gutters">
      <h3 class="making__more-title">Try it yourself. Drag a drawing into its shot.</h3>
      <div class="making__pairs">
        <ProcessCompare
          v-for="p in pairs"
          :key="p.alt"
          :mono="p.sketch"
          :bloom="p.film"
          :alt="p.alt"
          mono-label="Drawing"
          bloom-label="Film"
          ratio="16 / 10"
        />
      </div>
      <NuxtLink to="/work/eclipse-solaire" class="making__link">See how the whole film was made</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.making {
  position: relative;
}

.making__scroll {
  height: 320vh;
}

.making__stage {
  align-content: center;
  display: grid;
  gap: 2.4rem;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  padding-top: 5rem;
  position: sticky;
  top: 0;
}

.making__words {
  font-size: 18vw;
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 0.86;
}

.making__word {
  display: block;
  opacity: 0.12;
  transition: opacity 0.5s ease;
}

.making__word.is-on {
  opacity: 1;
}

.making__frame {
  aspect-ratio: 16 / 9;
  background-color: var(--c-canvas);
  overflow: hidden;
  position: relative;
}

.making__layer {
  inset: 0;
  position: absolute;
}

.making__layer--wipe {
  --wipe: 100%;

  clip-path: inset(0 var(--wipe) 0 0);
}

.making__layer img {
  display: block;
  height: 100%;
  object-fit: cover;
  width: 100%;
}

/* Trims the ruled border around the storyboard scan */
.making__layer:nth-child(2) img {
  transform: scale(1.05);
}

.making__script {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.6rem;
}

.making__scene {
  font-size: 1.4rem;
}

.making__text {
  font-size: 2.2rem;
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.making__copy {
  display: grid;
}

.making__para {
  font-size: 1.6rem;
  grid-area: 1 / 1;
  line-height: 1.35;
  opacity: 0;
  transition: opacity 0.35s ease;
}

.making__para.is-on {
  opacity: 1;
}

.making__more {
  padding-bottom: 12rem;
  padding-top: 6rem;
}

.making__more-title {
  font-size: 3.2rem;
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
  max-width: 16ch;
  padding-bottom: 3.2rem;
}

.making__pairs {
  display: grid;
  gap: 0.8rem;
}

.making__link {
  display: inline-block;
  font-size: 1.8rem;
  margin-top: 2.4rem;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.3em;
}

@media (hover: hover) {
  .making__link:hover {
    text-decoration-thickness: 2px;
  }
}

@media (min-width: 1024px) {
  .making__stage {
    /* Always the full column wide; short windows trim its height instead */
    --shot-h: min(37.125vw, 63svh);

    column-gap: 2.4vw;
    grid-template-columns: minmax(0, 1fr) 66vw;
    grid-template-rows: auto auto auto;
    padding-top: 3vw;
    row-gap: 0;
  }

  .making__what {
    grid-column: 1 / -1;
  }

  /* Capitals level with the top of the shot, last line with its bottom */
  .making__words {
    align-self: start;
    font-size: min(8.2vw, var(--shot-h) * 0.255);
    margin-top: -0.067em;
  }

  .making__frame {
    aspect-ratio: auto;
    grid-column: 2;
    grid-row: 2 / 4;
    height: var(--shot-h);
  }

  .making__copy {
    align-self: end;
    margin-bottom: -0.35vw;
  }

  .making__para {
    font-size: 1.25vw;
    max-width: 28vw;
  }

  .making__script {
    padding: 1.6vw;
  }

  .making__scene {
    font-size: 1.1vw;
  }

  .making__text {
    font-size: 4vw;
    line-height: 1;
  }

  .making__more {
    padding-bottom: 12vw;
    padding-top: 4vw;
  }

  .making__more-title {
    font-size: 4.4vw;
    padding-bottom: 3vw;
  }

  .making__pairs {
    gap: 0.6vw;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .making__link {
    font-size: 1.4vw;
    margin-top: 2vw;
  }
}

@media (prefers-reduced-motion: reduce) {
  .making__scroll,
  .making__stage {
    height: auto;
    position: relative;
  }

  .making__stage {
    padding-top: 8rem;
  }

  .making__word,
  .making__para {
    opacity: 1;
  }

  .making__para {
    grid-area: auto;
    padding-bottom: 1.6rem;
  }

  .making__layer--wipe {
    --wipe: 0%;
  }

  .making__layer:nth-child(3) {
    --wipe: 50%;
  }
}

/* Tells a first-time visitor what they are looking at. */
.making__what {
  font-size: 1.9rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.making__scene {
  font-weight: 600;
}

.making__words,
.making__more-title {
  font-weight: 600;
}

.making__para {
  color: color-mix(in srgb, var(--c-ink) 72%, transparent);
}

@media (min-width: 1024px) {
  .making__what {
    font-size: 2.1vw;
    letter-spacing: -0.03em;
    padding-bottom: 2.4vw;
  }
}
</style>
