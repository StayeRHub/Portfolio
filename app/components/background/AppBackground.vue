<script setup lang="ts">
// Only if WebGL can't run: then a still gradient stands in for the shader.
const unavailable = ref(false)
const backgroundReady = useState('background-ready', () => false)
const { reduceMotion } = useSettings()

function onUnavailable() {
  unavailable.value = true
  backgroundReady.value = true
}

// Scrolling from the hero into the sections dims the background: 0 at the top, full once the
// hero has scrolled away. The drawn value eases toward the scroll position every frame, so a
// mouse wheel's steps turn into one smooth fade. Written straight to the dim layer's opacity
// (one element, no style recalc of the whole background), and only when it changes.
const dim = ref<HTMLElement | null>(null)
let written = ''
let frame = 0
let current = 0
let last = 0

const target = () => {
  const progress = (window.scrollY - window.innerHeight * 0.15) / (window.innerHeight * 0.7)
  return Math.min(Math.max(progress, 0), 1)
}

const write = () => {
  const value = current.toFixed(3)
  if (value === written || !dim.value) return
  written = value
  dim.value.style.setProperty('--dim', value)
}

const step = (now: number) => {
  // A frame's timestamp can be a little older than the moment it was scheduled: never negative.
  const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1)
  last = now
  const goal = target()
  current += (goal - current) * (1 - Math.exp(-dt * 6))
  if (Math.abs(goal - current) < 0.002) current = goal
  write()
  frame = current === goal ? 0 : requestAnimationFrame(step)
}

const schedule = () => {
  if (reduceMotion.value) {
    current = target()
    write()
    return
  }
  if (frame) return
  last = performance.now()
  frame = requestAnimationFrame(step)
}

onMounted(() => {
  current = target()
  write()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
})
</script>

<template>
  <div class="bg" aria-hidden="true">
    <div v-if="unavailable" class="bg__fallback" />
    <BackgroundShader @unavailable="onUnavailable" />
    <div ref="dim" class="bg__dim" />
    <div class="bg__grain" />
  </div>
</template>

<style scoped>
/* While the page loads, a calm base in the surface's own colours: the shader fades in over it,
   so the first paint never shows a different picture that then jumps.
   Sized to the LARGE viewport (100lvh): on phones the browser's toolbar hides while you scroll
   and the visible area grows; a background sized to the current viewport would leave a strip of
   bare page at the bottom until it catches up, and resize the canvas on every toolbar move. */
.bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  height: 100lvh;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background:
    radial-gradient(120% 90% at 70% 30%, var(--bg-load-glow), transparent 70%),
    var(--bg);
}

/* No WebGL: a still version of the metal sheet. */
.bg__fallback {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      152deg,
      var(--bg-steel-deep) 0%,
      var(--bg-black) 30%,
      var(--bg-steel) 52%,
      var(--bg-white) 64%,
      var(--bg-steel) 78%,
      var(--bg-black) 100%
    );
}

/* Darkens the surface behind the sections (see --dim above; --bg-dim is the strength). */
.bg__dim {
  position: absolute;
  inset: 0;
  background: #000;
  opacity: calc(var(--dim, 0) * var(--bg-dim));
}

/* Film grain: a tiny noise tile, jittered every few frames. The layer overhangs the viewport by
   exactly one tile (240px) on each side, and the jumps stay within it: the same look as a huge
   layer, at a fraction of the GPU memory (a 3x-viewport layer is ~100 MB on a phone). */
.bg__grain {
  position: absolute;
  inset: -240px;
  opacity: var(--grain-opacity);
  background-image: var(--noise-tile);
  animation: grain 1.1s steps(1) infinite;
  will-change: transform;
}

@keyframes grain {
  0%,
  100% {
    transform: translate(0, 0);
  }
  10% {
    transform: translate(-60px, -120px);
  }
  20% {
    transform: translate(-180px, 60px);
  }
  30% {
    transform: translate(84px, -228px);
  }
  40% {
    transform: translate(-60px, 228px);
  }
  50% {
    transform: translate(-180px, 120px);
  }
  60% {
    transform: translate(180px, 0);
  }
  70% {
    transform: translate(0, 180px);
  }
  80% {
    transform: translate(36px, 216px);
  }
  90% {
    transform: translate(-120px, 120px);
  }
}
</style>
