<template>
  <section class="home-intro">
    <div class="home-intro__wrapper gutters">
      <div class="intro">
        <h1 class="intro__title h1 letter-H">Highlights</h1>
        <p class="section-title p7 ttu fw440">/ ABOUT THE BORED LAB</p>
      </div>
      <div class="home-intro__links">
        <ArrowLink to="/work" label="The Work" count="03" full-length />
        <ArrowLink to="/about" label="The Studio" full-length />
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-intro {
  position: relative;
}

.home-intro::after {
  background-color: var(--c-paper);
  content: '';
  height: 100lvh;
  left: 0;
  position: absolute;
  top: 100%;
  width: 100%;
}

.home-intro__wrapper {
  background-color: var(--c-paper);
  padding-bottom: 0;
  position: relative;
}

.intro {
  display: flex;
  flex-direction: column;
  padding-top: 0.8rem;
}

@media (min-width: 1024px) {
  .intro {
    padding-top: 0.46296vw;
  }
}

.intro .section-title {
  order: -1;
  padding-bottom: 1.6rem;
}

@media (min-width: 1024px) {
  .intro .section-title {
    padding-bottom: 0.92593vw;
  }
}

.intro__title {
  max-width: 36rem;
}

@media (min-width: 768px) {
  .intro__title {
    max-width: 80%;
  }
}

@media (min-width: 1024px) {
  .intro__title {
    max-width: 96.93287vw;
  }
}

.home-intro__links {
  align-items: stretch;
  display: flex;
  flex-direction: column;
  padding-top: 7rem;
  row-gap: 2.6rem;
}

@media (min-width: 1024px) {
  .home-intro__links {
    align-items: flex-start;
    column-gap: 2.08333vw;
    flex-direction: row;
    padding-bottom: 0.5787vw;
    padding-top: 3.47222vw;
  }
}
</style>
