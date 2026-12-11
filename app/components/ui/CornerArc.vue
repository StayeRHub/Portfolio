<script setup lang="ts">
/**
 * One corner detail: a thin steel arc running just inside a card's rounded corner, concentric
 * with it, fading out along both edges. Place inside a positioned card with radius --radius-lg.
 */
withDefaults(defineProps<{ corner?: 'tl' | 'tr' | 'bl' | 'br'; inset?: string }>(), {
  corner: 'tr',
  inset: '5px',
})
</script>

<template>
  <i class="arc" :class="`arc--${corner}`" :style="{ '--inset': inset }" aria-hidden="true" />
</template>

<style scoped>
.arc {
  --r: calc(var(--radius-lg) - var(--inset));
  position: absolute;
  z-index: 1;
  width: calc(var(--r) + 2.5rem);
  height: calc(var(--r) + 2.5rem);
  border: 0 solid color-mix(in srgb, var(--accent) 90%, transparent);
  pointer-events: none;
}

.arc--tl {
  top: var(--inset);
  left: var(--inset);
  border-top-width: 1px;
  border-left-width: 1px;
  border-top-left-radius: var(--r);
  mask-image: linear-gradient(135deg, #000 30%, transparent 70%);
}

.arc--tr {
  top: var(--inset);
  right: var(--inset);
  border-top-width: 1px;
  border-right-width: 1px;
  border-top-right-radius: var(--r);
  mask-image: linear-gradient(225deg, #000 30%, transparent 70%);
}

.arc--bl {
  bottom: var(--inset);
  left: var(--inset);
  border-bottom-width: 1px;
  border-left-width: 1px;
  border-bottom-left-radius: var(--r);
  mask-image: linear-gradient(45deg, #000 30%, transparent 70%);
}

.arc--br {
  bottom: var(--inset);
  right: var(--inset);
  border-bottom-width: 1px;
  border-right-width: 1px;
  border-bottom-right-radius: var(--r);
  mask-image: linear-gradient(315deg, #000 30%, transparent 70%);
}
</style>
