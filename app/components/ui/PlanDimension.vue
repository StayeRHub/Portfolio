<script setup lang="ts">
/**
 * A dimension line as on an architect's drawing: a thin line with 45° slash ticks at both ends,
 * and the live size of its parent element (in px, no unit, like millimetres on a plan) written
 * in a gap in the middle. It spans its positioned parent along `axis`; place it across with
 * the `offset` (distance from the parent's left edge for y, from its top for x; negative = outside).
 */
const props = withDefaults(defineProps<{ axis?: 'x' | 'y'; offset?: string }>(), {
  axis: 'x',
  offset: '50%',
})

const el = ref<HTMLElement | null>(null)
const size = ref<number | null>(null)
let observer: ResizeObserver | undefined

onMounted(() => {
  const parent = el.value?.parentElement
  if (!parent || !('ResizeObserver' in window)) return
  observer = new ResizeObserver(([entry]) => {
    const box = entry?.borderBoxSize?.[0]
    if (box) size.value = Math.round(props.axis === 'x' ? box.inlineSize : box.blockSize)
  })
  observer.observe(parent)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <span ref="el" class="dim" :class="`dim--${axis}`" :style="{ '--offset': offset }" aria-hidden="true">
    <i class="dim__line" />
    <i class="dim__tick is-start" />
    <i class="dim__tick is-end" />
    <span v-if="size" class="dim__label">{{ size }}</span>
  </span>
</template>

<style scoped>
.dim {
  --dim-color: color-mix(in srgb, var(--accent) 60%, transparent);
  --gap: 2.75rem;
  position: absolute;
  z-index: 2;
  pointer-events: none;
}

.dim--x {
  left: 0;
  right: 0;
  top: var(--offset);
  height: 0;
}

.dim--y {
  top: 0;
  bottom: 0;
  left: var(--offset);
  width: 0;
}

/* The line runs a few px past both ends, as drafted; a gap in the middle holds the size. */
.dim__line {
  position: absolute;
  background: var(--dim-color);
}

.dim--x .dim__line {
  left: -5px;
  right: -5px;
  top: 0;
  height: 1px;
  -webkit-mask-image: linear-gradient(90deg, #000 calc(50% - var(--gap) / 2), transparent 0 calc(50% + var(--gap) / 2), #000 0);
  mask-image: linear-gradient(90deg, #000 calc(50% - var(--gap) / 2), transparent 0 calc(50% + var(--gap) / 2), #000 0);
}

.dim--y .dim__line {
  top: -5px;
  bottom: -5px;
  left: 0;
  width: 1px;
  -webkit-mask-image: linear-gradient(#000 calc(50% - var(--gap) / 2), transparent 0 calc(50% + var(--gap) / 2), #000 0);
  mask-image: linear-gradient(#000 calc(50% - var(--gap) / 2), transparent 0 calc(50% + var(--gap) / 2), #000 0);
}

/* Architectural ticks: short 45° strokes where the line meets each extension line. */
.dim__tick {
  position: absolute;
  width: 1px;
  height: 9px;
  background: var(--text);
  opacity: 0.55;
  transform: translate(-50%, -50%) rotate(45deg);
}

.dim--x .dim__tick {
  top: 0;
}

.dim--x .dim__tick.is-start {
  left: 0;
}

.dim--x .dim__tick.is-end {
  left: 100%;
}

.dim--y .dim__tick {
  left: 0;
}

.dim--y .dim__tick.is-start {
  top: 0;
}

.dim--y .dim__tick.is-end {
  top: 100%;
}

.dim__label {
  position: absolute;
  top: 50%;
  left: 50%;
  color: var(--muted);
  font: 500 0.625rem / 1 var(--font-mono);
  letter-spacing: 0.06em;
  white-space: nowrap;
  transform: translate(-50%, -50%);
}

.dim--x .dim__label {
  top: 0;
}

/* On the vertical line the size reads bottom to top, as on a drawing. */
.dim--y .dim__label {
  left: 0;
  transform: translate(-50%, -50%) rotate(-90deg);
}
</style>
