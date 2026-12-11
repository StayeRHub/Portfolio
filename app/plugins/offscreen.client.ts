/**
 * Pauses the endless decorative animations (metal sheen on headings, section-card traces, grain
 * jitter, pings, the caret) inside page sections that are out of view. Several of them repaint
 * every frame; without this they keep doing so off screen, competing with scrolling on phones.
 *
 * Each section and the footer gets `is-offscreen` while it's out of view (styled in main.css,
 * "Off-screen sections"). Re-run after every page render (language switches render a new page).
 */
export default defineNuxtPlugin((nuxtApp) => {
  if (!('IntersectionObserver' in window)) return

  let observer: IntersectionObserver | null = null

  const observe = () => {
    observer?.disconnect()
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.classList.toggle('is-offscreen', !entry.isIntersecting)
      },
      // Resume a little before a section scrolls in, so its animation is already running.
      { rootMargin: '200px 0px' },
    )
    for (const el of document.querySelectorAll('#main > section, .footer')) observer.observe(el)
  }

  const schedule = () => {
    requestAnimationFrame(observe)
  }
  nuxtApp.hook('app:mounted', schedule)
  nuxtApp.hook('page:finish', schedule)
})
