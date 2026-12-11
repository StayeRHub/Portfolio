/**
 * Visitor settings (accessibility and performance), saved in localStorage.
 *
 * Each setting maps to a class on <html> that the CSS reads (see main.css, "Settings"):
 *   reduce-motion   no animations or transitions (from the motion setting, or the device's)
 *   perf            performance mode: still background, no glass distortion, no grain jitter
 *   bg-still        background drawn once instead of animated
 *   no-grain        film grain hidden
 *   high-contrast   stronger text, lines and panels (defaults to the device's "more contrast")
 *   text-lg         larger text
 *
 * The same classes are applied before the first paint by SETTINGS_HEAD_SCRIPT (app.vue), so a
 * saved choice never flashes the default first.
 */
export type MotionSetting = 'system' | 'reduce' | 'full'
export type TextSize = 'md' | 'lg'

export interface Settings {
  motion: MotionSetting
  performance: boolean
  background: boolean
  grain: boolean
  contrast: boolean
  textSize: TextSize
}

export const SETTINGS_KEY = 'portfolio-settings'

export const DEFAULT_SETTINGS: Settings = {
  motion: 'system',
  performance: false,
  background: true,
  grain: true,
  contrast: false,
  textSize: 'md',
}

/** Inline <head> script: applies the stored settings' classes before anything is drawn. */
export const SETTINGS_HEAD_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem('${SETTINGS_KEY}')||'{}'),c=document.documentElement.classList,m=s.motion||'system';if(m==='reduce'||(m==='system'&&matchMedia('(prefers-reduced-motion: reduce)').matches))c.add('reduce-motion');if(s.performance)c.add('perf');if(s.background===false)c.add('bg-still');if(s.grain===false)c.add('no-grain');if(s.contrast===undefined?matchMedia('(prefers-contrast: more)').matches:s.contrast)c.add('high-contrast');if(s.textSize==='lg')c.add('text-lg')}catch(e){}})()`

export function useSettings() {
  const settings = useState<Settings>('settings', () => ({ ...DEFAULT_SETTINGS }))
  // The device's reduced-motion preference, kept up to date by plugins/settings.client.ts.
  const systemReducedMotion = useState('settings-system-reduced-motion', () => false)

  const reduceMotion = computed(
    () => settings.value.motion === 'reduce' || (settings.value.motion === 'system' && systemReducedMotion.value),
  )
  /** Whether the background shader should animate (otherwise it draws one still frame). */
  const animateBackground = computed(
    () => settings.value.background && !settings.value.performance && !reduceMotion.value,
  )

  const reset = () => {
    settings.value = { ...DEFAULT_SETTINGS }
  }

  return { settings, systemReducedMotion, reduceMotion, animateBackground, reset }
}
