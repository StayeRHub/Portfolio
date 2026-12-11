<script setup lang="ts">
/**
 * Settings popover: accessibility (motion, text size, contrast) and performance (performance
 * mode, animated background, film grain). Same glass popover behaviour as the language menu.
 */
import type { MotionSetting, TextSize } from '~/composables/useSettings'


const { t } = useI18n()
const { settings, systemReducedMotion, reduceMotion, reset } = useSettings()

const open = useHeaderPopover('settings')
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const panelId = useId()
useLiquidGlass(panel, { bezel: 28 })


const motionOptions = computed<{ value: MotionSetting; label: string }[]>(() => [
  { value: 'system', label: t('settings.motionSystem') },
  { value: 'full', label: t('settings.motionFull') },
  { value: 'reduce', label: t('settings.motionReduce') },
])
const textOptions = computed<{ value: TextSize; label: string }[]>(() => [
  { value: 'md', label: t('settings.textDefault') },
  { value: 'lg', label: t('settings.textLarge') },
])

// The animated background only applies when nothing else has stilled it.
const backgroundLocked = computed(() => settings.value.performance || reduceMotion.value)

function close(returnFocus = false) {
  open.value = false
  if (returnFocus) trigger.value?.focus()
}

function onPointerDown(event: PointerEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    close(true)
  }
}

onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown))
</script>

<template>
  <div ref="root" class="settings" @keydown="onKeydown">
    <button
      ref="trigger"
      type="button"
      class="settings__trigger"
      :class="{ 'is-open': open }"
      :aria-expanded="open"
      :aria-controls="panelId"
      :aria-label="t('settings.open')"
      :title="t('settings.title')"
      @click="open = !open"
    >
      <Icon name="lucide:settings-2" class="settings__icon" aria-hidden="true" />
    </button>

    <Transition name="pop">
      <div
        v-if="open"
        :id="panelId"
        ref="panel"
        class="settings__panel glass"
        role="group"
        :aria-label="t('settings.title')"
      >
        <section class="settings__group">
          <h3 class="label settings__heading">{{ t('settings.accessibility') }}</h3>
          <div class="settings__row settings__row--stack">
            <span class="settings__text">
              <span class="settings__name">{{ t('settings.motion') }}</span>
              <!-- What "Device" means right now (the system's reduced-motion setting). -->
              <span :id="`${panelId}-motion-hint`" class="settings__hint">
                {{ systemReducedMotion ? t('settings.motionDeviceOff') : t('settings.motionDeviceOn') }}
              </span>
            </span>
            <UiSegmented
              v-model="settings.motion"
              :label="t('settings.motion')"
              :options="motionOptions"
              :describedby="`${panelId}-motion-hint`"
            />
          </div>
          <div class="settings__row settings__row--stack">
            <span class="settings__name">{{ t('settings.textSize') }}</span>
            <UiSegmented v-model="settings.textSize" :label="t('settings.textSize')" :options="textOptions" />
          </div>
          <div class="settings__row">
            <span class="settings__name">{{ t('settings.contrast') }}</span>
            <UiSwitch v-model="settings.contrast" :label="t('settings.contrast')" />
          </div>
        </section>

        <section class="settings__group">
          <h3 class="label settings__heading">{{ t('settings.performance') }}</h3>
          <div class="settings__row">
            <span class="settings__text">
              <span class="settings__name">{{ t('settings.perfMode') }}</span>
              <span class="settings__hint">{{ t('settings.perfHint') }}</span>
            </span>
            <UiSwitch v-model="settings.performance" :label="t('settings.perfMode')" />
          </div>
          <div class="settings__row">
            <span class="settings__name">{{ t('settings.background') }}</span>
            <UiSwitch
              :model-value="settings.background && !backgroundLocked"
              :disabled="backgroundLocked"
              :label="t('settings.background')"
              @update:model-value="settings.background = $event"
            />
          </div>
          <div class="settings__row">
            <span class="settings__name">{{ t('settings.grain') }}</span>
            <UiSwitch v-model="settings.grain" :label="t('settings.grain')" />
          </div>
        </section>

        <button type="button" class="settings__reset mono" @click="reset">
          <Icon name="lucide:rotate-ccw" class="settings__reset-icon" aria-hidden="true" />
          {{ t('settings.reset') }}
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.settings {
  position: relative;
}

.settings__trigger {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.25s;
}

.settings__trigger:hover,
.settings__trigger.is-open {
  background: var(--track);
}

.settings__icon {
  width: 1.0625rem;
  height: 1.0625rem;
  transition: transform 0.5s var(--ease-out);
}

.settings__trigger.is-open .settings__icon {
  transform: rotate(90deg);
}

.settings__panel {
  position: absolute;
  top: calc(100% + 0.75rem);
  right: 0;
  z-index: 60;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: min(19rem, calc(100vw - 2 * var(--edge)));
  padding: 0.75rem;
  border-radius: 1.25rem;
  /* Its own glass, even when the header around it is bare (--glass-o inherits). */
  --glass-o: 1;
  --glass-blur: 18px;
  --glass-1: var(--glass-menu-1);
  --glass-2: var(--glass-menu-2);
}

.settings__group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.5rem 0.375rem 0.875rem;
}

.settings__group + .settings__group {
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}

.settings__heading {
  margin: 0;
  font-weight: 400;
}

.settings__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.settings__row--stack {
  flex-direction: column;
  align-items: stretch;
  gap: 0.5rem;
}

.settings__text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.settings__name {
  color: var(--text);
  font-size: 0.875rem;
}

.settings__hint {
  color: var(--muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

.settings__reset {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 0.375rem;
  margin: 0 0.375rem 0.25rem;
  padding: 0.375rem 0;
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 0.75rem;
  cursor: pointer;
  transition: color 0.25s;
}

.settings__reset:hover {
  color: var(--text);
}

.settings__reset-icon {
  width: 0.875rem;
  height: 0.875rem;
}

/* Same open/close as the language menu: glass through --glass-o, content through opacity. */
.pop-enter-active {
  transition:
    --glass-o 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.25s var(--ease-out);
}

.pop-leave-active {
  transition:
    --glass-o 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.15s ease;
}

.pop-enter-active > *,
.pop-leave-active > * {
  transition: opacity 0.18s ease;
}

.pop-enter-from,
.pop-leave-to {
  --glass-o: 0;
  box-shadow: none;
  transform: translateY(-0.25rem);
}

.pop-enter-from > *,
.pop-leave-to > * {
  opacity: 0;
}
</style>
