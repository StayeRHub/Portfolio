<script setup lang="ts">
/**
 * The band between two sections: hatched bars inside the content column, framed by full-width
 * hairlines (fading out before the viewport edges) with "+" marks where the lines cross.
 */
withDefaults(defineProps<{ size?: 'md' | 'lg' }>(), { size: 'md' })
</script>

<template>
  <div class="gutter" :class="`gutter--${size}`" aria-hidden="true">
    <div class="frame gutter__band hatch">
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
