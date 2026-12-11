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
// mouse wheel's steps turn into one smooth fade. Written as a CSS variable.
const root = ref<HTMLElement | null>(null)
let frame = 0
let current = 0
let last = 0

const target = () => {
  const progress = (window.scrollY - window.innerHeight * 0.15) / (window.innerHeight * 0.7)
  return Math.min(Math.max(progress, 0), 1)
}

const write = () => root.value?.style.setProperty('--dim', current.toFixed(4))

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
  <div ref="root" class="bg" aria-hidden="true">
    <div v-if="unavailable" class="bg__fallback" />
    <BackgroundShader @unavailable="onUnavailable" />
    <div class="bg__dim" />
    <div class="bg__grain" />
  </div>
</template>

<style scoped>
/* While the page loads, a calm base in the surface's own colours: the shader fades in over it,
   so the first paint never shows a different picture that then jumps. */
.bg {
  position: fixed;
  inset: 0;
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

/* Film grain: a tiny noise tile, jittered every few frames. */
.bg__grain {
  position: absolute;
  inset: -100%;
  opacity: var(--grain-opacity);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.2' intercept='-0.6'/%3E%3CfeFuncG type='linear' slope='2.2' intercept='-0.6'/%3E%3CfeFuncB type='linear' slope='2.2' intercept='-0.6'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: grain 1.1s steps(1) infinite;
  will-change: transform;
}

@keyframes grain {
  0%,
  100% {
    transform: translate(0, 0);
  }
  10% {
    transform: translate(-2.5%, -5%);
  }
  20% {
    transform: translate(-7.5%, 2.5%);
  }
  30% {
    transform: translate(3.5%, -12.5%);
  }
  40% {
    transform: translate(-2.5%, 12.5%);
  }
  50% {
    transform: translate(-7.5%, 5%);
  }
  60% {
    transform: translate(7.5%, 0);
  }
  70% {
    transform: translate(0, 7.5%);
  }
  80% {
    transform: translate(1.5%, 17.5%);
  }
  90% {
    transform: translate(-5%, 5%);
  }
}
</style>
