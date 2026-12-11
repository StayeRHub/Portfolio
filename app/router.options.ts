import type { RouterConfig } from '@nuxt/schema'

/** Route names carry the locale as a suffix (`index___es`); this strips it. */
const baseName = (name: unknown) => String(name ?? '').split('___')[0]

export default {
  scrollBehavior(to, from, savedPosition) {
    // First load: the browser has already placed the page (at the top, or at the #section in the
    // URL). If the reader scrolled while the app was starting, never move them. A reload may
    // restore the previous position, but only if they haven't scrolled yet.
    if (!from.matched.length) return window.scrollY === 0 && savedPosition ? savedPosition : false

    // Back/forward: return to where the reader was.
    if (savedPosition) return savedPosition

    // Switching language shows the same page in another language: stay exactly where you are,
    // instead of jumping to the top or to a #section left over in the URL.
    if (from.name && baseName(to.name) === baseName(from.name) && to.path !== from.path) return false

    // Smooth unless animations are off (setting or device): then jump.
    if (to.hash) {
      const reduce = document.documentElement.classList.contains('reduce-motion')
      return { el: to.hash, behavior: reduce ? 'auto' : 'smooth' }
    }
    return { top: 0 }
  },
} satisfies RouterConfig
