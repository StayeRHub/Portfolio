<script setup lang="ts">
/**
 * Intro loader: a thin line in the centre of the screen over the background, filling as the
 * page gets ready (app started, fonts, every file loaded, background drawn). Then the line
 * fades and the page appears, with the hero's own entrance.
 *
 * Shown for at least MIN_MS so it reads as a deliberate intro rather than a flicker, and for at
 * most MAX_MS, so a slow step never holds the page back. With animations off it skips the
 * minimum. Hidden from screen readers: the page content is in the document the whole time.
 */
const MIN_MS = 1100
const MAX_MS = 4000

const backgroundReady = useState('background-ready', () => false)
const { reduceMotion } = useSettings()
const progress = ref(0.06)

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

onMounted(async () => {
  const root = document.documentElement
  // Without the class (the head script's safety timer already ran) there is nothing to show.
  if (!root.classList.contains('is-loading')) {
    finishIntro()
    return
  }

  const steps: Promise<unknown>[] = [
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => window.addEventListener('load', resolve, { once: true })),
    new Promise<void>((resolve) => {
      if (backgroundReady.value) return resolve()
      const stop = watch(backgroundReady, (ready) => {
        if (!ready) return
        stop()
        resolve()
      })
    }),
  ]
  // The app has started (this component mounted): the first part of the line.
  let finished = 1
  const total = steps.length + 1
  const advance = () => (progress.value = Math.max(progress.value, finished / total))
  advance()
  for (const step of steps) step.then(() => (finished++, advance()))

  await Promise.race([Promise.all(steps), wait(MAX_MS)])
  if (!reduceMotion.value) await wait(Math.max(0, MIN_MS - performance.now()))

  progress.value = 1
  if (!reduceMotion.value) await wait(450)
  root.classList.remove('is-loading')
  finishIntro()
})
</script>

<template>
  <div class="loader" aria-hidden="true">
    <span class="loader__track">
      <span class="loader__fill" :style="{ transform: `scaleX(${progress})` }" />
    </span>
  </div>
</template>

<style scoped>
/* Visible only while <html> has `is-loading` (see utils/intro.ts); then fades away. */
.loader {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.7s var(--ease-out),
    visibility 0s linear 0.7s;
}

:global(html.is-loading .loader) {
  opacity: 1;
  visibility: visible;
  transition: none;
}

.loader__track {
  position: relative;
  width: clamp(7rem, 18vw, 11rem);
  height: 1px;
  overflow: hidden;
  background: var(--line-strong);
  transition: transform 0.7s var(--ease-out);
}

/* On the way out the line stretches a little as it fades. */
:global(html:not(.is-loading) .loader__track) {
  transform: scaleX(1.5);
}

.loader__fill {
  position: absolute;
  inset: 0;
  transform-origin: left;
  background: linear-gradient(90deg, var(--accent), var(--text));
  transition: transform 0.5s var(--ease-out);
}

/* A glint travelling along the line while it waits. */
.loader__fill::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 35%;
  background: linear-gradient(90deg, transparent, var(--text), transparent);
  animation: glint 1.3s ease-in-out infinite;
}

@keyframes glint {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(300%);
  }
}
</style>
