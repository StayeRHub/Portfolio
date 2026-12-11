/**
 * The intro: on a fresh page load a loading line shows over the background (AppLoader) and the
 * page appears once the app, fonts and background are ready.
 *
 * INTRO_HEAD_SCRIPT marks <html> with `is-loading` before the first paint. It runs only when
 * JavaScript does, so without it the page simply shows at once; a timer removes the class
 * anyway if the app never starts.
 */
export const INTRO_TIMEOUT_MS = 6000

export const INTRO_HEAD_SCRIPT = `(function(){var c=document.documentElement.classList;c.add('is-loading');setTimeout(function(){c.remove('is-loading')},${INTRO_TIMEOUT_MS})})()`

let resolveIntro: (() => void) | undefined

/** Settles once the page is shown. Scroll reveals wait for it, so they play in view, not behind the loader. */
export const introDone: Promise<void> = import.meta.client
  ? new Promise((resolve) => (resolveIntro = resolve))
  : Promise.resolve()

export function finishIntro() {
  resolveIntro?.()
}
