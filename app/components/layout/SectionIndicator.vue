<script setup lang="ts">
/**
 * Fixed rail on the right: one dash per section, the current one longer and in the steel accent.
 * Labels show on hover, and stay visible while a click is scrolling the page to its section.
 * (The background tones itself down along the right edge, so the rail stays readable.)
 */
const { t } = useI18n()
const { active, navigating, navigateTo } = useScrollState()
</script>

<template>
  <nav class="indicator" :class="{ 'is-navigating': navigating }" :aria-label="t('nav.progress')">
    <a
      v-for="id in SECTION_IDS"
      :key="id"
      :href="`#${id}`"
      class="indicator__item"
      :class="{ 'is-active': active === id }"
      :aria-current="active === id ? 'location' : undefined"
      @click="navigateTo(id)"
    >
      <span class="indicator__label">{{ t(`nav.${id}`) }}</span>
      <span class="indicator__dash" aria-hidden="true" />
    </a>
  </nav>
</template>

<style scoped>
.indicator {
  position: fixed;
  top: 50%;
  right: max(1.5rem, env(safe-area-inset-right));
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  transform: translateY(-50%);
  /* Fades in after the intro loader (main.css, "Intro"). */
  transition: opacity 0.8s var(--ease-out) 0.3s;
}

.indicator__item {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  height: 1.5rem;
  text-decoration: none;
}

.indicator__label {
  color: var(--muted-strong);
  font: 0.6875rem var(--font-mono);
  letter-spacing: 0.06em;
  text-transform: lowercase;
  opacity: 0;
  transform: translateX(0.375rem);
  transition:
    opacity 0.3s,
    transform 0.3s var(--ease-out),
    color 0.3s;
}

.indicator:hover .indicator__label,
.indicator:focus-within .indicator__label,
.indicator.is-navigating .indicator__label {
  opacity: 1;
  transform: none;
}

.indicator__dash {
  width: 0.875rem;
  height: 2px;
  background: color-mix(in oklab, var(--text) 45%, transparent);
  transition:
    width 0.35s var(--ease-out),
    background 0.3s;
}

.indicator__item:hover .indicator__dash {
  width: 1.25rem;
  background: var(--text);
}

.indicator__item:hover .indicator__label,
.indicator__item.is-active .indicator__label {
  color: var(--text);
}

.indicator__item.is-active .indicator__dash {
  width: 1.875rem;
  background: var(--accent);
}

@media (max-width: 47.99rem) {
  .indicator {
    display: none;
  }
}
</style>
