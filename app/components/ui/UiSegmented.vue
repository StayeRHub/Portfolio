<script setup lang="ts" generic="T extends string">
/**
 * A small segmented picker: one option is selected, like a radio group. A highlight slides
 * to the selected option (instantly when animations are off). Keyboard follows the
 * ARIA radio pattern: Tab enters on the selected option, arrow keys (and Home/End) move and select.
 */
const model = defineModel<T>({ required: true })
const props = defineProps<{ label: string; options: { value: T; label: string }[]; describedby?: string }>()

const buttons = ref<HTMLButtonElement[]>([])

// One highlight that slides under the selected option (the options share the width equally).
const selected = computed(() => Math.max(0, props.options.findIndex((o) => o.value === model.value)))
const thumbStyle = computed(() => ({
  width: `calc((100% - 6px) / ${props.options.length})`,
  transform: `translateX(${selected.value * 100}%)`,
}))

function onKeydown(event: KeyboardEvent, index: number) {
  const last = props.options.length - 1
  const next =
    event.key === 'ArrowRight' || event.key === 'ArrowDown'
      ? index === last ? 0 : index + 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
        ? index === 0 ? last : index - 1
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? last
            : -1
  if (next < 0) return
  event.preventDefault()
  model.value = props.options[next]!.value
  buttons.value[next]?.focus()
}
</script>

<template>
  <div class="seg" role="radiogroup" :aria-label="label" :aria-describedby="describedby">
    <span class="seg__thumb" :style="thumbStyle" aria-hidden="true" />
    <button
      v-for="(option, i) in options"
      :key="option.value"
      ref="buttons"
      type="button"
      role="radio"
      class="seg__option"
      :class="{ 'is-active': model === option.value }"
      :aria-checked="model === option.value"
      :tabindex="model === option.value ? 0 : -1"
      @click="model = option.value"
      @keydown="onKeydown($event, i)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.seg {
  position: relative;
  display: flex;
  padding: 3px;
  border-radius: 999px;
  background: var(--track);
}

.seg__thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  border-radius: 999px;
  background: var(--thumb);
  box-shadow:
    inset 0 1px 0 var(--glass-hi),
    0 2px 8px -3px var(--shadow);
  transition: transform 0.35s var(--ease-out);
}

/* Animations off: jump straight there (no transition at all, not even the near-zero one). */
:global(html.reduce-motion .seg__thumb) {
  transition: none !important;
}

.seg__option {
  position: relative;
  flex: 1 1 0;
  height: 1.75rem;
  padding: 0 0.625rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font: 500 0.75rem var(--font-sans);
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.25s;
}

.seg__option:hover {
  color: var(--text);
}

.seg__option.is-active {
  color: var(--text);
}
</style>
