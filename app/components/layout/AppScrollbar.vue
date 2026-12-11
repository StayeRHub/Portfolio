<script setup lang="ts">
/**
 * The page's own scrollbar. The browser's is hidden (html.custom-scrollbar, set before the first
 * paint by a head script in app.vue, so only when JavaScript runs) and the page uses the full
 * width; this thin overlay thumb shows where you are instead.
 *
 * Barely there: it fades in while scrolling or when the pointer reaches the right edge, and
 * widens a little under the pointer. With a mouse it can be dragged, and a click on the empty
 * track moves a page up or down. Scrolling itself stays native (wheel, keys, touch, assistive
 * tech), so the bar is hidden from screen readers; on touch screens it only shows the position.
 */
const PAD = 4
const MIN_THUMB = 32

const { scrolling } = useScrollState()
const scrollable = ref(false)
const hover = ref(false)
const dragging = ref(false)
const thumb = ref({ size: 0, offset: 0 })

const metrics = () => {
  const view = window.innerHeight
  const full = document.documentElement.scrollHeight
  const track = view - PAD * 2
  const size = Math.max(MIN_THUMB, (view / full) * track)
  return { view, full, track, size, max: full - view }
}

let frame = 0
function measure() {
  frame = 0
  const { track, size, max } = metrics()
  scrollable.value = max > 1
  if (!scrollable.value) return
  thumb.value = { size, offset: (window.scrollY / max) * (track - size) }
}
const schedule = () => {
  frame ||= requestAnimationFrame(measure)
}

// Dragging the thumb: pointer travel maps to scroll distance.
let dragStart = { y: 0, scroll: 0 }
function onThumbDown(event: PointerEvent) {
  if (event.button !== 0) return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  dragging.value = true
  dragStart = { y: event.clientY, scroll: window.scrollY }
}
function onThumbMove(event: PointerEvent) {
  if (!dragging.value) return
  const { track, size, max } = metrics()
  const perPixel = max / Math.max(1, track - size)
  window.scrollTo({ top: dragStart.scroll + (event.clientY - dragStart.y) * perPixel, behavior: 'instant' })
}
function onThumbUp(event: PointerEvent) {
  dragging.value = false
  const el = event.currentTarget as HTMLElement
  if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId)
}

// A click on the empty track: one page toward the click (smooth unless animations are off).
function onTrackDown(event: PointerEvent) {
  if (event.button !== 0 || event.target !== event.currentTarget) return
  const below = event.clientY > PAD + thumb.value.offset + thumb.value.size
  window.scrollBy({ top: (below ? 1 : -1) * window.innerHeight * 0.85 })
}

let observer: ResizeObserver | undefined
onMounted(() => {
  measure()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  // The page grows and shrinks (fonts, language, reveals): keep the thumb in proportion.
  observer = new ResizeObserver(schedule)
  observer.observe(document.body)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  observer?.disconnect()
})
</script>

<template>
  <div
    v-show="scrollable"
    class="scrollbar"
    :class="{ 'is-visible': scrolling || hover || dragging, 'is-dragging': dragging }"
    aria-hidden="true"
    @pointerenter="hover = true"
    @pointerleave="hover = false"
    @pointerdown="onTrackDown"
  >
    <div
      class="scrollbar__thumb"
      :style="{ height: `${thumb.size}px`, transform: `translateY(${thumb.offset}px)` }"
      @pointerdown.stop="onThumbDown"
      @pointermove="onThumbMove"
      @pointerup="onThumbUp"
      @pointercancel="onThumbUp"
    />
  </div>
</template>

<style scoped>
.scrollbar {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 70;
  width: 0.875rem;
  opacity: 0;
  transition: opacity 0.6s ease;
}

.scrollbar.is-visible {
  opacity: 1;
  transition-duration: 0.25s;
}

/* The hit area is wider than the line you see. */
.scrollbar__thumb {
  position: absolute;
  top: 4px;
  right: 0;
  width: 100%;
  touch-action: none;
}

.scrollbar__thumb::before {
  content: '';
  position: absolute;
  top: 0;
  right: 3px;
  bottom: 0;
  width: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 26%, transparent);
  transition:
    width 0.25s var(--ease-out),
    background 0.25s;
}

.scrollbar:hover .scrollbar__thumb::before,
.scrollbar.is-dragging .scrollbar__thumb::before {
  width: 6px;
  background: color-mix(in srgb, var(--text) 48%, transparent);
}

:global(html.high-contrast .scrollbar__thumb::before) {
  background: color-mix(in srgb, var(--text) 60%, transparent);
}

/* Touch: the page scrolls by touch anyway; the bar only shows the position. */
@media (pointer: coarse) {
  .scrollbar {
    pointer-events: none;
  }
}

@media (forced-colors: active) {
  .scrollbar__thumb::before {
    background: CanvasText;
  }
}
</style>
