<script setup lang="ts">
/**
 * A glowing line that travels around the box's border (following its border-radius).
 * The line is grainy, like the page background: an animated noise mask eats into it.
 *
 * Adapted from the dashboard's PanelTraceBox.
 */
const props = withDefaults(
  defineProps<{
    /** Only show and run the trace while hovered. */
    animatedOnlyOnHover?: boolean
    /** Time per lap. Ignored when `speed` is set. */
    animationDuration?: string
    /** Pixels per second along the border: the same speed on any box size. */
    speed?: number | null
    lineColor?: string
    /** Colour at the middle of each line, where it's brightest (a metallic glint). */
    highlightColor?: string
    /** Length of the glowing line. */
    lineWidth?: string
    /** Thickness of the border strip. */
    borderWidth?: string
    lineCount?: number
    /** Grain texture on the line. */
    grain?: boolean
    /** Run the line over the child's own border (true) or in a strip just outside it. */
    overlap?: boolean
  }>(),
  {
    animatedOnlyOnHover: true,
    animationDuration: '5s',
    speed: null,
    lineColor: 'var(--trace)',
    highlightColor: 'var(--trace-hi)',
    lineWidth: '220px',
    borderWidth: '2px',
    lineCount: 2,
    grain: true,
    overlap: true,
  },
)

// Each line is built from short segments placed one after another along the border,
// so its length is measured along the path (a single glow would reach across thin boxes).
const SEGMENTS = 24
// Along the line: transparent at both ends, full in the middle.
const fade = (t: number) => `${(1 - Math.abs(2 * t - 1)) * 100}%`
// How much of the highlight colour: only toward the middle, so the line reads as steel with a glint.
const glint = (t: number) => `${Math.max(0, 1 - Math.abs(2 * t - 1) * 1.6) ** 1.5 * 100}%`

const segments = computed(() =>
  Array.from({ length: props.lineCount * SEGMENTS }, (_, n) => {
    const k = n % SEGMENTS
    return {
      key: n,
      style: {
        '--i': Math.floor(n / SEGMENTS),
        '--x': (k + 0.5) / SEGMENTS - 0.5,
        '--a0': fade(k / SEGMENTS),
        '--a1': fade((k + 1) / SEGMENTS),
        '--h0': glint(k / SEGMENTS),
        '--h1': glint((k + 1) / SEGMENTS),
      },
    }
  }),
)

const box = ref<HTMLElement | null>(null)
const perimeter = ref(0)
let observer: ResizeObserver | null = null

// A rounded rectangle's perimeter: straight sides plus the four quarter arcs.
function measure() {
  const el = box.value
  if (!el) return
  const { width, height } = el.getBoundingClientRect()
  const r = Math.min(Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, width / 2, height / 2)
  perimeter.value = 2 * (width + height) - (8 - 2 * Math.PI) * r
}

const duration = computed(() =>
  props.speed && perimeter.value ? `${(perimeter.value / props.speed).toFixed(2)}s` : props.animationDuration,
)

const boxStyle = computed(() => ({
  '--trace-duration': duration.value,
  '--trace-color': props.lineColor,
  '--trace-glint': props.highlightColor,
  '--trace-length': props.lineWidth,
  '--trace-border': props.borderWidth,
  '--trace-count': props.lineCount,
  '--trace-segments': SEGMENTS,
}))

onMounted(() => {
  if (!props.speed || !box.value) return
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(box.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="box"
    class="trace-box"
    :class="{ 'only-hover': animatedOnlyOnHover, 'has-grain': grain, 'is-overlap': overlap }"
    :style="boxStyle"
  >
    <!-- Ring mask: only the border strip of each segment is visible. -->
    <div class="trace-ring" aria-hidden="true">
      <span v-for="segment in segments" :key="segment.key" class="trace-segment" :style="segment.style" />
    </div>
    <div class="trace-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.trace-box {
  position: relative;
}

.trace-content {
  position: relative;
  height: 100%;
  padding: var(--trace-border);
}

.is-overlap > .trace-content {
  padding: 0;
}

.trace-ring {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  padding: var(--trace-border);
  pointer-events: none;
  /* Keep only the padding strip: full box minus content box. */
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  /* Hides the anti-aliasing seams between segments; the mask keeps the strip edges sharp. */
  filter: blur(0.75px);
  transition: opacity 0.3s ease;
}

/* Grain: a noise layer intersected with the ring, jittered like the background grain. */
.has-grain .trace-ring {
  mask:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 0 0 0 0.05'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")
      0 0 / 160px 160px repeat intersect,
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  animation: trace-grain 1.1s steps(1) infinite;
}

.only-hover .trace-ring {
  opacity: 0;
}

.only-hover:hover .trace-ring,
.only-hover:focus-within .trace-ring {
  opacity: 1;
}

/* offset-distance is measured along the path, so the line moves at a constant speed on long
   and short sides alike. border-box follows the box's border-radius. offset-rotate: auto turns
   each segment with the border, around corners too. */
.trace-segment {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--trace-length) / var(--trace-segments));
  height: calc(var(--trace-border) * 2 + 2px);
  background: linear-gradient(
    90deg,
    color-mix(in srgb, color-mix(in srgb, var(--trace-glint) var(--h0), var(--trace-color)) var(--a0), transparent),
    color-mix(in srgb, color-mix(in srgb, var(--trace-glint) var(--h1), var(--trace-color)) var(--a1), transparent)
  );
  offset-path: border-box;
  offset-anchor: center;
  offset-rotate: auto;
  animation: trace var(--trace-duration) linear infinite;
  /* Spread several lines evenly around the lap. */
  animation-delay: calc(var(--trace-duration) * var(--i) / var(--trace-count) * -1);
}

.only-hover:not(:hover):not(:focus-within) :is(.trace-segment, .trace-ring) {
  animation-play-state: paused;
}

/* --x places the segment inside its line; on a closed path the distance wraps around. */
@keyframes trace {
  from {
    offset-distance: calc(0% + var(--trace-length) * var(--x));
  }
  to {
    offset-distance: calc(100% + var(--trace-length) * var(--x));
  }
}

@keyframes trace-grain {
  0%,
  100% {
    mask-position: 0 0, 0 0, 0 0;
  }
  25% {
    mask-position: 37px 91px, 0 0, 0 0;
  }
  50% {
    mask-position: 113px 23px, 0 0, 0 0;
  }
  75% {
    mask-position: 61px 137px, 0 0, 0 0;
  }
}

:global(html.reduce-motion .trace-ring) {
  display: none;
}

/* Performance mode: the line still travels, but its grain stops jittering. */
:global(html.perf .has-grain .trace-ring) {
  animation: none;
}
</style>
