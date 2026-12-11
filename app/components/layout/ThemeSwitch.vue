<script setup lang="ts">
/**
 * Light / Dark / Device switch. The highlight slides between options and the theme crossfades.
 */
type Mode = 'light' | 'dark' | 'system'

const { t } = useI18n()
const colorMode = useColorMode()
const { reduceMotion } = useSettings()

const modes: { id: Mode; icon: string }[] = [
  { id: 'light', icon: 'lucide:sun' },
  { id: 'dark', icon: 'lucide:moon' },
  { id: 'system', icon: 'lucide:monitor' },
]

// The stored preference is only known in the browser; render the highlight after mount
// so the prerendered HTML and the first client render match.
const mounted = ref(false)
onMounted(() => (mounted.value = true))

const selectedIndex = computed(() => (mounted.value ? modes.findIndex((m) => m.id === colorMode.preference) : -1))

/** Switches theme with a short crossfade (View Transitions, where supported). */
function select(mode: Mode) {
  if (colorMode.preference === mode) return

  if (!document.startViewTransition || reduceMotion.value) {
    colorMode.preference = mode
    return
  }

  document.startViewTransition(async () => {
    colorMode.preference = mode
    await nextTick()
    // Give the colour-mode module a moment to swap the class on <html>.
    await new Promise((resolve) => setTimeout(resolve, 30))
  })
}
</script>

<template>
  <div class="switch" role="group" :aria-label="t('theme.label')">
    <span class="switch__thumb" :class="selectedIndex >= 0 ? `is-${selectedIndex}` : 'is-hidden'" aria-hidden="true" />
    <button
      v-for="mode in modes"
      :key="mode.id"
      type="button"
      class="switch__option"
      :class="{ 'is-active': mounted && colorMode.preference === mode.id }"
      :aria-pressed="mounted && colorMode.preference === mode.id"
      :aria-label="t(`theme.${mode.id}`)"
      :title="t(`theme.${mode.id}`)"
      @click="select(mode.id)"
    >
      <Icon :name="mode.icon" class="switch__icon" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.switch {
  position: relative;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: var(--track);
}

.switch__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 999px;
  background: var(--thumb);
  box-shadow:
    inset 0 1px 0 var(--glass-hi),
    0 3px 10px -2px var(--shadow);
  transition:
    transform 0.3s var(--ease-out),
    opacity 0.3s;
}

.switch__thumb.is-1 {
  transform: translateX(calc(2.125rem + 2px));
}

.switch__thumb.is-2 {
  transform: translateX(calc(2 * (2.125rem + 2px)));
}

.switch__thumb.is-hidden {
  opacity: 0;
}

.switch__option {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 2.125rem;
  height: 2.125rem;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.3s;
}

.switch__option:hover,
.switch__option.is-active {
  color: var(--text);
}

.switch__icon {
  width: 1rem;
  height: 1rem;
}
</style>
