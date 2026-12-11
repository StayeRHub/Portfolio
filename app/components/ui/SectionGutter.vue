<script setup lang="ts">
/**
 * The band between two sections: hatched bars inside the content column, framed by full-width
 * hairlines (fading out before the viewport edges) with "+" marks where the lines cross.
 * `measure` adds a drawing-style dimension: the column's width across the band, or the band's
 * height in the left or right margin (wide screens only).
 */
withDefaults(defineProps<{ size?: 'md' | 'lg'; measure?: 'width' | 'left' | 'right' }>(), { size: 'md' })
</script>

<template>
  <div class="gutter" :class="`gutter--${size}`" aria-hidden="true">
    <div class="frame gutter__band">
      <i class="gutter__hatch hatch" :class="{ 'is-cut': measure === 'width' }" />
      <PlanDimension v-if="measure === 'width'" axis="x" />
      <PlanDimension
        v-else-if="measure"
        axis="y"
        class="gutter__dim-out"
        :offset="measure === 'left' ? '-2.5rem' : 'calc(100% + 2.5rem)'"
      />
      <i class="gutter__mark gutter__mark--tl" />
      <i class="gutter__mark gutter__mark--tr" />
      <i class="gutter__mark gutter__mark--bl" />
      <i class="gutter__mark gutter__mark--br" />
    </div>
  </div>
</template>

<style scoped>
.gutter {
  position: relative;
}

.gutter::before,
.gutter::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  z-index: 1;
  height: 1px;
  background: var(--line);
  -webkit-mask-image: var(--fade-x);
  mask-image: var(--fade-x);
  pointer-events: none;
}

.gutter::before {
  top: 0;
}

.gutter::after {
  bottom: 0;
}

.gutter__band {
  height: clamp(1.5rem, 3.5vw, 2.5rem);
}

.gutter__hatch {
  position: absolute;
  inset: 0;
}

/* Room in the hatching for the width written across it. */
.gutter__hatch.is-cut {
  -webkit-mask-image: linear-gradient(90deg, #000 calc(50% - 2.5rem), transparent 0 calc(50% + 2.5rem), #000 0);
  mask-image: linear-gradient(90deg, #000 calc(50% - 2.5rem), transparent 0 calc(50% + 2.5rem), #000 0);
}

/* Dimensions outside the column need a margin wide enough to hold them. */
.gutter__dim-out {
  display: none;
}

@media (min-width: 86rem) {
  .gutter__dim-out {
    display: block;
  }
}

.gutter--lg .gutter__band {
  height: clamp(2.5rem, 6vw, 4.5rem);
}

.gutter__mark {
  position: absolute;
  z-index: 2;
  width: 11px;
  height: 11px;
  background:
    linear-gradient(var(--line-strong), var(--line-strong)) center / 100% 1px no-repeat,
    linear-gradient(var(--line-strong), var(--line-strong)) center / 1px 100% no-repeat;
}

.gutter__mark--tl {
  top: 0;
  left: -1px;
  transform: translate(-50%, -50%);
}

.gutter__mark--tr {
  top: 0;
  right: -1px;
  transform: translate(50%, -50%);
}

.gutter__mark--bl {
  bottom: 0;
  left: -1px;
  transform: translate(-50%, 50%);
}

.gutter__mark--br {
  bottom: 0;
  right: -1px;
  transform: translate(50%, 50%);
}
</style>
