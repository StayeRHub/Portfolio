<script setup lang="ts">
import { profile } from '~/data/profile'

/**
 * Floating header. At the top of the page it's bare (no background or border); once the page
 * scrolls it becomes a glass pill. Visible at the top and while scrolling, it slides away ~1.4s
 * after scrolling stops, and comes back when the pointer nears the top edge, while a menu is
 * open, or when it holds keyboard focus.
 *
 * Phones: full width, logo + language + menu button; links and the theme switch live in the menu.
 */
const { t } = useI18n()
const { active, atTop, scrolling, navigateTo } = useScrollState()

const nearTop = ref(false)
const langOpen = useHeaderPopover('lang')
const settingsOpen = useHeaderPopover('settings')
// Shared with the language and settings popovers: opening one closes the others.
const menuOpen = useHeaderPopover('menu')
const hasFocus = ref(false)

const bar = ref<HTMLElement | null>(null)
const sheet = ref<HTMLElement | null>(null)
useLiquidGlass(bar, { bezel: 22 })
useLiquidGlass(sheet, { bezel: 28 })

const visible = computed(
  () =>
    atTop.value ||
    scrolling.value ||
    nearTop.value ||
    langOpen.value ||
    settingsOpen.value ||
    menuOpen.value ||
    hasFocus.value,
)
const bare = computed(() => atTop.value && !menuOpen.value)

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  nearTop.value = event.clientY < 96
}

function onFocusOut(event: FocusEvent) {
  const header = event.currentTarget as HTMLElement
  if (!header.contains(event.relatedTarget as Node | null)) hasFocus.value = false
}

function go(id: SectionId) {
  navigateTo(id)
  menuOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && menuOpen.value) menuOpen.value = false
}

// Like the popovers, the phone menu closes when you tap anywhere outside the header.
const root = ref<HTMLElement | null>(null)
function onPointerDown(event: PointerEvent) {
  if (menuOpen.value && root.value && !root.value.contains(event.target as Node)) menuOpen.value = false
}

onMounted(() => {
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerdown', onPointerDown)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerdown', onPointerDown)
})
</script>

<template>
  <header
    ref="root"
    class="header"
    :class="{ 'is-visible': visible, 'is-bare': bare }"
    @focusin="hasFocus = true"
    @focusout="onFocusOut"
    @keydown="onKeydown"
  >
    <div ref="bar" class="header__bar glass">
      <!-- Named by its visible text (for voice control) plus who it is and where it goes. -->
      <a href="#hero" class="header__logo mono" @click="go('hero')">
        <span aria-hidden="true">&lt;</span>{{ profile.initials }}<span aria-hidden="true">&nbsp;/&gt;</span><span class="sr-only">, {{ profile.name }}: {{ t('footer.top') }}</span>
      </a>

      <nav class="header__nav" :aria-label="t('nav.sections')">
        <a
          v-for="id in NAV_IDS"
          :key="id"
          :href="`#${id}`"
          class="header__link"
          :class="{ 'is-active': active === id }"
          :aria-current="active === id ? 'location' : undefined"
          @click="go(id)"
        >
          {{ t(`nav.${id}`) }}
        </a>
      </nav>

      <div class="header__controls">
        <ThemeSwitch class="header__theme" />
        <LangSwitch />
        <SettingsMenu />
        <button
          type="button"
          class="header__menu-btn"
          :aria-expanded="menuOpen"
          aria-controls="mobile-nav"
          :aria-label="menuOpen ? t('nav.close') : t('nav.menu')"
          @click="menuOpen = !menuOpen"
        >
          <!-- Keyed: Nuxt Icon only loads the icon it was first created with, so swap instances. -->
          <Icon
            :key="menuOpen ? 'x' : 'menu'"
            :name="menuOpen ? 'lucide:x' : 'lucide:menu'"
            class="header__menu-icon"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>

    <Transition name="sheet">
      <div v-if="menuOpen" id="mobile-nav" ref="sheet" class="header__sheet glass">
        <nav class="header__sheet-nav" :aria-label="t('nav.sections')">
          <a
            v-for="(id, i) in NAV_IDS"
            :key="id"
            :href="`#${id}`"
            class="header__sheet-link"
            :class="{ 'is-active': active === id }"
            :aria-current="active === id ? 'location' : undefined"
            @click="go(id)"
          >
            <span class="mono accent header__sheet-index">0{{ i + 1 }}</span>
            {{ t(`nav.${id}`) }}
          </a>
        </nav>
        <div class="header__sheet-row">
          <span class="label">{{ t('theme.label') }}</span>
          <ThemeSwitch />
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  top: max(1rem, env(safe-area-inset-top));
  left: 50%;
  z-index: 50;
  width: max-content;
  max-width: calc(100% - 2 * var(--edge));
  transform: translate(-50%, calc(-100% - 2rem));
  /* opacity: fades in after the intro loader (main.css, "Intro"). */
  transition:
    transform 0.5s var(--ease-out),
    opacity 0.8s var(--ease-out) 0.2s;
}

.header.is-visible {
  transform: translate(-50%, 0);
}

.header__bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.375rem 0.375rem 1.25rem;
  border-radius: 999px;
  white-space: nowrap;
  transition:
    --glass-o 0.4s ease,
    box-shadow 0.4s ease,
    gap 0.5s var(--ease-out),
    padding 0.5s var(--ease-out);
}

/* Top of the page: no background, border or shadow, and the three groups (logo, sections,
   controls) spread apart. Once the page scrolls they come together in the glass pill. */
.header.is-bare .header__bar {
  --glass-o: 0;
  box-shadow: none;
  gap: clamp(1.5rem, 5vw, 4.5rem);
}

/* Bare header sits straight on the background: links use the full text colour. */
.header.is-bare .header__link {
  color: var(--text);
}

.header__logo {
  display: inline-flex;
  align-items: center;
  min-height: 2.5rem;
  margin-right: 0.5rem;
  transition: margin 0.5s var(--ease-out);
  font-size: 0.8125rem;
  font-weight: 600;
  text-decoration: none;
}

.header__nav {
  display: flex;
}

.header__link {
  position: relative;
  padding: 0.5rem 0.625rem;
  color: var(--muted);
  font-size: 0.8125rem;
  text-decoration: none;
  transition: color 0.25s;
}

.header__link::after {
  content: '';
  position: absolute;
  left: 0.625rem;
  right: 0.625rem;
  bottom: 0.25rem;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.35s var(--ease-out);
}

.header__link:hover,
.header__link.is-active {
  color: var(--text);
}

.header__link:hover::after,
.header__link.is-active::after {
  transform: scaleX(1);
}

.header__controls {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.header__menu-btn {
  display: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--track);
  color: var(--text);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.header__menu-icon {
  width: 1.125rem;
  height: 1.125rem;
}

.header__sheet {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.625rem;
  padding: 0.5rem;
  border-radius: 1.5rem;
  /* Big links over moving content: frosted and tinted like the language menu. */
  --glass-blur: 18px;
  --glass-1: var(--glass-menu-1);
  --glass-2: var(--glass-menu-2);
}

.header__sheet-nav {
  display: flex;
  flex-direction: column;
}

.header__sheet-link {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 3rem;
  padding: 0 1rem;
  border-radius: 1rem;
  font-size: 1.0625rem;
  font-weight: 500;
  text-decoration: none;
  transition: background 0.2s;
}

.header__sheet-link:hover,
.header__sheet-link.is-active {
  background: var(--track);
}

.header__sheet-index {
  font-size: 0.75rem;
}

.header__sheet-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.625rem 0.5rem 0.25rem 1rem;
  border-top: 1px solid var(--line);
}

/* Same fade as the language menu: glass through --glass-o, content through its own opacity. */
.sheet-enter-active {
  transition:
    --glass-o 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.25s var(--ease-out);
}

.sheet-leave-active {
  transition:
    --glass-o 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.15s ease;
}

.sheet-enter-active > *,
.sheet-leave-active > * {
  transition: opacity 0.18s ease;
}

.sheet-enter-from,
.sheet-leave-to {
  --glass-o: 0;
  box-shadow: none;
  transform: translateY(-0.375rem);
}

.sheet-enter-from > *,
.sheet-leave-to > * {
  opacity: 0;
}

@media (max-width: 47.99rem) {
  .header {
    left: var(--edge);
    right: var(--edge);
    width: auto;
    max-width: none;
    transform: translateY(calc(-100% - 2rem));
  }

  .header.is-visible {
    transform: none;
  }

  .header__bar,
  .header.is-bare .header__bar {
    justify-content: space-between;
    gap: 0.5rem;
    padding-left: 1rem;
  }

  .header__nav,
  .header__theme {
    display: none;
  }

  .header__menu-btn {
    display: grid;
  }
}
</style>
