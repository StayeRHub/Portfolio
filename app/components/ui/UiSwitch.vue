<script setup lang="ts">
/** On/off switch (role="switch"). The thumb slides; no bounce. */
const model = defineModel<boolean>({ required: true })
defineProps<{ label: string; disabled?: boolean }>()
</script>

<template>
  <button
    type="button"
    role="switch"
    class="toggle"
    :class="{ 'is-on': model }"
    :aria-checked="model"
    :aria-label="label"
    :disabled="disabled"
    @click="model = !model"
  >
    <span class="toggle__thumb" aria-hidden="true" />
  </button>
</template>

<style scoped>
.toggle {
  position: relative;
  flex: none;
  width: 2.5rem;
  height: 1.5rem;
  padding: 0;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: var(--track);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 0.25s,
    border-color 0.25s,
    opacity 0.25s;
}

.toggle.is-on {
  border-color: transparent;
  background: var(--accent);
}

.toggle:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.toggle__thumb {
  position: absolute;
  top: 50%;
  left: 3px;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: var(--text);
  box-shadow: 0 1px 3px var(--shadow);
  transform: translateY(-50%);
  transition: transform 0.3s var(--ease-out);
}

/* Animations off: jump straight there (no transition at all, not even the near-zero one). */
:global(html.reduce-motion .toggle__thumb) {
  transition: none !important;
}

.toggle.is-on .toggle__thumb {
  background: #fff;
  transform: translate(1rem, -50%);
}
</style>
