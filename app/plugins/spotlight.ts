/**
 * v-spotlight: a soft light that follows the pointer inside a card (styled in main.css,
 * [data-spot]). The pointer position is written to --spot-x / --spot-y, once per frame.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const handlers = new WeakMap<HTMLElement, (e: PointerEvent) => void>()

  nuxtApp.vueApp.directive<HTMLElement>('spotlight', {
    getSSRProps: () => ({ 'data-spot': '' }),
    mounted(el) {
      el.dataset.spot = ''
      let frame = 0
      let x = 0
      let y = 0
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const rect = el.getBoundingClientRect()
        x = e.clientX - rect.left
        y = e.clientY - rect.top
        frame ||= requestAnimationFrame(() => {
          frame = 0
          el.style.setProperty('--spot-x', `${x}px`)
          el.style.setProperty('--spot-y', `${y}px`)
        })
      }
      handlers.set(el, onMove)
      el.addEventListener('pointermove', onMove, { passive: true })
      el.addEventListener('pointerenter', onMove, { passive: true })
    },
    unmounted(el) {
      const onMove = handlers.get(el)
      if (!onMove) return
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerenter', onMove)
    },
  })
})
