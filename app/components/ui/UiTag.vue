<script setup lang="ts">
defineProps<{ icon?: string }>()
</script>

<template>
  <span class="tag" :class="{ 'tag--icon': icon }">
    <Icon v-if="icon" :name="icon" class="tag__icon" aria-hidden="true" />
    <slot />
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 1.625rem;
  padding: 0 0.625rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--muted);
  font: 0.75rem var(--font-mono);
  white-space: nowrap;
  transition:
    border-color 0.25s,
    color 0.25s,
    background 0.25s;
}

.tag:not(.tag--icon)::before {
  content: '';
  width: 5px;
  height: 5px;
  border-radius: 1px;
  background: var(--accent);
}

.tag:hover {
  border-color: var(--accent);
  color: var(--text);
}

.tag--icon {
  min-height: 2.25rem;
  padding: 0 0.875rem;
  font-size: 0.8125rem;
  color: var(--text);
  background: var(--surface);
}

.tag__icon {
  width: 1.05rem;
  height: 1.05rem;
  color: var(--accent);
}
</style>
