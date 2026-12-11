<script setup lang="ts">
/** Language menu: a glass popover that fades in and slides down slightly. */

const { t, locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()

/** Same page in another language, without the #section from the current URL. */
const localeLink = (code: (typeof locales.value)[number]['code']) => switchLocalePath(code).split('#')[0] || '/'

const currentName = computed(() => locales.value.find((l) => l.code === locale.value)?.name ?? '')

const open = useHeaderPopover('lang')
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const menuId = useId()
const menu = ref<HTMLElement | null>(null)
useLiquidGlass(menu, { bezel: 28 })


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
  <div ref="root" class="lang" @keydown="onKeydown">
    <button
      ref="trigger"
      type="button"
      class="lang__trigger"
      :aria-expanded="open"
      :aria-controls="menuId"
      @click="open = !open"
    >
      <Icon name="lucide:globe" class="lang__icon" aria-hidden="true" />
      <!-- Announced as "Language: EN (English)": the visible code stays part of the name. -->
      <span class="sr-only">{{ t('lang.label') }}: </span>
      <span class="lang__code">{{ locale.toUpperCase() }}</span>
      <span class="sr-only"> ({{ currentName }})</span>
      <Icon name="lucide:chevron-down" class="lang__chevron" :class="{ 'is-open': open }" aria-hidden="true" />
    </button>

    <Transition name="pop">
      <ul v-if="open" :id="menuId" ref="menu" class="lang__menu glass" :aria-label="t('lang.label')">
        <li v-for="item in locales" :key="item.code" class="lang__item">
          <NuxtLink
            :to="localeLink(item.code)"
            :hreflang="item.language"
            :lang="item.code"
            class="lang__link"
            :class="{ 'is-current': item.code === locale }"
            :aria-current="item.code === locale ? 'true' : undefined"
            @click="close()"
          >
            <span>{{ item.name }}</span>
            <Icon v-if="item.code === locale" name="lucide:check" class="lang__check" aria-hidden="true" />
            <span v-else class="lang__item-code">{{ item.code.toUpperCase() }}</span>
          </NuxtLink>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.lang {
  position: relative;
}

.lang__trigger {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  height: 2.5rem;
  padding: 0 0.75rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  font: 500 0.75rem var(--font-mono);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.25s;
}

.lang__trigger:hover {
  background: var(--track);
}

.lang__icon {
  width: 1rem;
  height: 1rem;
}

.lang__chevron {
  width: 0.875rem;
  height: 0.875rem;
  color: var(--muted);
  transition: transform 0.25s var(--ease-out);
}

.lang__chevron.is-open {
  transform: rotate(180deg);
}

.lang__menu {
  position: absolute;
  top: calc(100% + 0.75rem);
  right: 0;
  z-index: 60;
  display: flex;
  flex-direction: column;
  min-width: 13rem;
  margin: 0;
  padding: 0.375rem;
  list-style: none;
  border-radius: 1.125rem;
  transform-origin: top right;
  /* Its own glass, even when the header around it is bare (--glass-o inherits). */
  --glass-o: 1;
  /* A list to read: a little more frost and tint than the header. */
  --glass-blur: 18px;
  --glass-1: var(--glass-menu-1);
  --glass-2: var(--glass-menu-2);
}

.lang__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  height: 2.5rem;
  padding: 0 0.75rem;
  border-radius: 0.75rem;
  color: var(--text);
  font-size: 0.875rem;
  text-decoration: none;
  transition: background 0.2s;
}

.lang__link:hover {
  background: var(--glass-1);
}

.lang__link.is-current {
  background: var(--track);
}

.lang__item-code {
  color: var(--muted);
  font: 0.6875rem var(--font-mono);
}

.lang__check {
  width: 0.95rem;
  height: 0.95rem;
  color: var(--accent);
}

/* Open and close: a short fade with a small slide, no scaling. The glass fades through
   --glass-o and the items through their own opacity, never the menu's opacity, so the blur
   is there from the first frame. */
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
