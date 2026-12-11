/**
 * v-reveal: fades and lifts an element in the first time it scrolls into view.
 * Optional value is a delay in milliseconds, e.g. v-reveal="120".
 * v-reveal.scale is for containers: they also grow from slightly smaller (no blur).
 *
 * State is kept in data attributes (not classes) so Vue's class patching never wipes it.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | null = null

  const getObserver = () =>
    (observer ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          ;(entry.target as HTMLElement).dataset.revealed = ''
          observer?.unobserve(entry.target)
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    ))

  nuxtApp.vueApp.directive<HTMLElement, number | undefined>('reveal', {
    getSSRProps(binding) {
      return {
        'data-reveal': binding.modifiers.scale ? 'scale' : '',
        style: binding.value ? `--reveal-delay: ${binding.value}ms` : undefined,
      }
    },
    mounted(el, binding) {
      el.dataset.reveal = binding.modifiers.scale ? 'scale' : ''
      if (binding.value) el.style.setProperty('--reveal-delay', `${binding.value}ms`)

      if (!('IntersectionObserver' in window)) {
        el.dataset.revealed = ''
        return
      }
      // Elements already in view reveal once the intro loader has gone, so you see them play.
      introDone.then(() => el.isConnected && getObserver().observe(el))
    },
    unmounted(el) {
      observer?.unobserve(el)
    },
  })
})
