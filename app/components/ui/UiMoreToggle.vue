<script setup lang="ts">
/** A quiet text button that opens and closes a collapsed block ("Read more" / "Show less"). */
defineProps<{ expanded: boolean; controls: string; more: string; less: string }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button type="button" class="more mono" :aria-expanded="expanded" :aria-controls="controls" @click="$emit('toggle')">
    <Icon name="lucide:chevron-down" class="more__icon" :class="{ 'is-open': expanded }" aria-hidden="true" />
    {{ expanded ? less : more }}
  </button>
</template>

<style scoped>
.more {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0;
  border: 0;
  background: none;
  color: color-mix(in oklab, var(--accent) 70%, var(--text));
  font-size: 0.8125rem;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: color 0.25s;
}

.more:hover {
  color: var(--text);
}

.more__icon {
  width: 1rem;
  height: 1rem;
  transition: transform 0.4s var(--ease-out);
}

.more__icon.is-open {
  transform: rotate(180deg);
}
</style>
