<script setup lang="ts">
/** An editor window: a tab bar with the file name, a body, and an optional footer. */
withDefaults(defineProps<{ title: string; as?: string; interactive?: boolean }>(), { as: 'div', interactive: false })
</script>

<template>
  <component :is="as" class="win" :class="{ 'win--interactive': interactive }">
    <div class="win__bar">
      <span class="win__dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="win__title">{{ title }}</span>
    </div>
    <div class="win__body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="win__footer">
      <slot name="footer" />
    </div>
  </component>
</template>

<style scoped>
.win {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-md);
  background: var(--cell-bg);
  transition:
    background 0.3s,
    border-color 0.3s,
    box-shadow 0.5s var(--ease-out);
}

.win--interactive:hover {
  background: var(--cell-bg-hover);
  border-color: color-mix(in oklab, var(--accent) 50%, transparent);
  box-shadow: 0 24px 50px -24px var(--shadow);
}

.win__bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  height: 2.375rem;
  padding: 0 0.875rem;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font: 0.75rem var(--font-mono);
}

.win__dots {
  display: flex;
  gap: 0.5rem;
}

.win__dots i {
  width: 9px;
  height: 9px;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  transition:
    background 0.3s,
    border-color 0.3s;
}

.win--interactive:hover .win__dots i {
  border-color: transparent;
  background: var(--accent);
}

.win--interactive:hover .win__dots i:nth-child(1) {
  background: var(--text);
}

.win--interactive:hover .win__dots i:nth-child(2) {
  opacity: 0.6;
}

.win--interactive:hover .win__dots i:nth-child(3) {
  opacity: 0.3;
}

.win__title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.win__body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.win__footer {
  display: flex;
  border-top: 1px solid var(--line);
}
</style>
