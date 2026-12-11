let installed = false
let navigationTimer: ReturnType<typeof setTimeout> | undefined

/**
 * Shared scroll state: which section is in view, whether the page is at the top,
 * whether the user is scrolling right now (true until ~1.4s after the last scroll),
 * and whether a menu link is scrolling the page to a section (`navigating`).
 * Listeners are installed once, the first time a component asks for it in the browser.
 */
export function useScrollState() {
  const active = useState<SectionId>('scroll:active', () => 'hero')
  const atTop = useState('scroll:at-top', () => true)
  const scrolling = useState('scroll:scrolling', () => false)
  const target = useState<SectionId | null>('scroll:target', () => null)
  const navigating = computed(() => target.value !== null)

  /** Ends navigation once scrolling has been quiet for a moment. */
  const settleNavigation = (delay = 160) => {
    clearTimeout(navigationTimer)
    navigationTimer = setTimeout(() => (target.value = null), delay)
  }

  /** Call from a link's click handler: the highlight jumps to the target and stays there until arrival. */
  const navigateTo = (id: SectionId) => {
    target.value = id
    active.value = id
    // If the page doesn't need to move, this still clears the state.
    settleNavigation(400)
  }

  if (import.meta.client && !installed) {
    installed = true

    let idleTimer: ReturnType<typeof setTimeout> | undefined
    let frame = 0

    const measure = () => {
      frame = 0
      atTop.value = window.scrollY < 24
      if (target.value) return

      const line = window.innerHeight * 0.4
      let current: SectionId = 'hero'
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      active.value = current
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    window.addEventListener(
      'scroll',
      () => {
        scrolling.value = true
        clearTimeout(idleTimer)
        idleTimer = setTimeout(() => (scrolling.value = false), 1400)
        if (target.value) settleNavigation()
        schedule()
      },
      { passive: true },
    )
    window.addEventListener('scrollend', () => {
      if (!target.value) return
      clearTimeout(navigationTimer)
      target.value = null
      schedule()
    })
    window.addEventListener('resize', schedule, { passive: true })
    schedule()
  }

  return { active, atTop, scrolling, navigating, navigateTo }
}
