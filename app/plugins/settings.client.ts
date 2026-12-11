import { DEFAULT_SETTINGS, SETTINGS_KEY, type Settings } from '~/composables/useSettings'

/**
 * Loads the saved settings, keeps <html>'s setting classes in sync with them, saves changes,
 * and follows the device's reduced-motion preference.
 */
export default defineNuxtPlugin(() => {
  const { settings, systemReducedMotion, reduceMotion } = useSettings()

  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Partial<Settings>
    settings.value = {
      ...DEFAULT_SETTINGS,
      // Until the visitor chooses, follow the device's "more contrast" preference.
      contrast: window.matchMedia('(prefers-contrast: more)').matches,
      ...stored,
    }
  } catch {
    // Unreadable or blocked storage: keep the defaults.
  }

  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  systemReducedMotion.value = media.matches
  media.addEventListener('change', (e) => (systemReducedMotion.value = e.matches))

  const root = document.documentElement.classList
  watch(
    [settings, reduceMotion],
    ([s, reduce]) => {
      root.toggle('reduce-motion', reduce)
      root.toggle('perf', s.performance)
      root.toggle('bg-still', !s.background)
      root.toggle('no-grain', !s.grain)
      root.toggle('high-contrast', s.contrast)
      root.toggle('text-lg', s.textSize === 'lg')
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
      } catch {
        // Storage full or blocked: the choice still applies for this visit.
      }
    },
    { deep: true, immediate: true },
  )
})
