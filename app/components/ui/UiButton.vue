<script setup lang="ts">
/**
 * Editor-style button: hairline box with dashed guide lines that run past the corners.
 * Renders an <a> when `href` is set, otherwise a <button>.
 */
const props = withDefaults(
  defineProps<{
    href?: string
    variant?: 'primary' | 'secondary'
    size?: 'md' | 'lg'
    icon?: string
    leadingIcon?: string
    external?: boolean
  }>(),
  { variant: 'secondary', size: 'md' },
)
</script>

<template>
  <component
    :is="props.href ? 'a' : 'button'"
    :href="props.href"
    :type="props.href ? undefined : 'button'"
    :target="props.external ? '_blank' : undefined"
    :rel="props.external ? 'noopener noreferrer' : undefined"
    class="btn"
    :class="[`btn--${props.variant}`, `btn--${props.size}`]"
  >
    <Icon v-if="props.leadingIcon" :name="props.leadingIcon" class="btn__icon btn__icon--leading" aria-hidden="true" />
    <slot />
    <Icon v-if="props.icon" :name="props.icon" class="btn__icon" aria-hidden="true" />
  </component>
</template>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  min-height: 2.75rem;
  padding: 0 1.25rem;
  border: 1px solid var(--line-strong);
  /* A tinted, blurred base so the label reads anywhere on the background. */
  background: var(--control-bg);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  color: var(--text);
  font: 500 0.875rem var(--font-mono);
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 0.25s,
    border-color 0.25s,
    color 0.25s,
    transform 0.2s var(--ease-out);
}

/* Guide lines that overshoot the corners and stretch on hover. */
.btn::before,
.btn::after {
  content: '';
  position: absolute;
  border: 0 dashed var(--line-strong);
  pointer-events: none;
  transition:
    inset 0.45s var(--ease-spring),
    border-color 0.25s;
}

.btn::before {
  inset: -1px -0.5625rem;
  border-top-width: 1px;
  border-bottom-width: 1px;
}

.btn::after {
  inset: -0.5625rem -1px;
  border-left-width: 1px;
  border-right-width: 1px;
}

.btn:hover::before {
  inset: -1px -1rem;
}

.btn:hover::after {
  inset: -1rem -1px;
}

.btn:hover {
  background:
    linear-gradient(color-mix(in oklab, var(--accent) 16%, transparent) 0 0),
    var(--control-bg);
  border-color: var(--accent);
}

.btn:active {
  transform: scale(0.97);
}

.btn--primary {
  border-color: var(--accent);
  background:
    linear-gradient(color-mix(in oklab, var(--accent) 18%, transparent) 0 0),
    var(--control-bg);
  /* Accent pulled toward the text colour: still blue, readable on any background. */
  color: color-mix(in oklab, var(--accent) 50%, var(--text));
}

.btn--primary::before,
.btn--primary::after {
  border-color: color-mix(in oklab, var(--accent) 60%, transparent);
}

.btn--primary:hover {
  color: var(--text);
}

.btn--lg {
  min-height: 3.5rem;
  padding: 0 1.75rem;
  font-size: 1rem;
}

.btn__icon {
  width: 1rem;
  height: 1rem;
  flex: none;
  transition: transform 0.35s var(--ease-spring);
}

.btn:hover .btn__icon:not(.btn__icon--leading) {
  transform: translateX(3px);
}
</style>
