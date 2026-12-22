import type { RouterConfig } from '@nuxt/schema'

export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    // Keep the leaving page at its current scroll position while the rotated-sheet
    // enter transition slides over it. Wait for `page:transition:finish` before
    // letting Vue Router reset scroll to top.
    if (to.path !== from.path) {
      return new Promise((resolve) => {
        const nuxtApp = useNuxtApp()
        let settled = false
        const finish = () => {
          if (settled) return
          settled = true
          if (to.hash) {
            resolve(false)
          } else {
            resolve(savedPosition || { left: 0, top: 0 })
          }
        }
        nuxtApp.hooks.hookOnce('page:transition:finish', finish)
        window.setTimeout(finish, 1200)
      })
    }
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return false
  },
}
