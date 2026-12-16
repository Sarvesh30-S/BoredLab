export default defineNuxtConfig({
  compatibilityDate: '2025-04-01',
  devtools: { enabled: false },

  future: {
    compatibilityVersion: 4,
  },

  runtimeConfig: {
    public: {
      mediaBaseUrl: '',
    },
  },

  $production: {
    runtimeConfig: {
      public: {
        mediaBaseUrl: 'https://github.com/Sarvesh30-S/BoredLab/releases/download/media-v1',
      },
    },
  },

  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],

  typescript: {
    strict: true,
    typeCheck: false,
  },

  css: [
    '@fontsource-variable/inter',
    '~/assets/styles/reset.css',
    '~/assets/styles/tokens.css',
    '~/assets/styles/typography.css',
    '~/assets/styles/grid.css',
    '~/assets/styles/transitions.css',
    '~/assets/styles/mobile.css',
  ],

  app: {
    pageTransition: {
      name: 'page',
      mode: 'in-out',
    },
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'The Bored Lab',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'The Bored Lab is an experimental AI film studio crafting directed brand films, motion design, and visual storytelling.',
        },
      ],
      link: [
        { rel: 'preconnect', href: 'https://github.com' },
        { rel: 'preconnect', href: 'https://release-assets.githubusercontent.com', crossorigin: '' },
        { rel: 'dns-prefetch', href: 'https://github.com' },
        { rel: 'dns-prefetch', href: 'https://release-assets.githubusercontent.com' },
      ],
      script: [
        {
          innerHTML:
            "if('scrollRestoration'in history){history.scrollRestoration='manual';}document.documentElement.classList.add('is-preloading');window.scrollTo(0,0);",
        },
      ],
    },
  },
})
