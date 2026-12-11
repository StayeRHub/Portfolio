<script setup lang="ts">
import { profile } from '~/data/profile'

const { t, locale } = useI18n()
</script>

<template>
  <section id="hero" class="hero" aria-labelledby="hero-title">
    <div class="frame hero__frame">
      <div class="hero__content">
        <p class="hero__prompt mono halo">
          <Icon name="heroicons:command-line-20-solid" class="hero__prompt-icon" aria-hidden="true" />
          ~/portfolio <span class="hero__dollar">$</span> whoami
        </p>

        <div class="guide-x hero__title-row">
          <Transition name="swap" mode="out-in">
            <h1 id="hero-title" :key="locale" class="hero__title">
              <span class="metal">{{ t('hero.greeting', { name: profile.firstName }) }}</span>
            </h1>
          </Transition>
        </div>

        <!-- The alias, in a small hairline tag. -->
        <p class="hero__aka mono">
          <Icon name="heroicons:at-symbol-20-solid" class="hero__aka-icon" aria-hidden="true" />
          <span class="hero__aka-key" aria-hidden="true">aka</span>
          <span class="sr-only">{{ t('hero.alias') }}</span>
          <span class="hero__aka-name">{{ profile.alias }}</span>
        </p>

        <Transition name="swap" mode="out-in">
          <p :key="locale" class="hero__role mono halo">
            {{ t('hero.role') }}<span class="hero__caret" aria-hidden="true" />
          </p>
        </Transition>

        <p class="hero__intro halo">{{ t('hero.intro') }}</p>

        <div class="hero__actions halo">
          <UiButton href="#projects" variant="primary" icon="lucide:arrow-down">{{ t('hero.ctaProjects') }}</UiButton>
          <UiButton href="#contact" icon="lucide:arrow-up-right">{{ t('hero.ctaContact') }}</UiButton>
        </div>
      </div>

      <a href="#about" class="hero__scroll">
        <span class="label halo">{{ t('hero.scroll') }}<span class="sr-only">: {{ t('nav.about') }}</span></span>
        <span class="hero__scroll-line" aria-hidden="true"><span /></span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
}

.hero__frame {
  flex: 1;
  display: flex;
  flex-direction: column;
  /* No column guide lines on the hero: on the bare background they read as a border around
     the screen. The sections below keep theirs. */
  border-inline: 0;
  padding: calc(var(--header-offset) + 2rem) clamp(1.25rem, 3.5vw, 2.5rem) 1.75rem;
}

.hero__content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(1.25rem, 2.5vw, 1.75rem);
  text-align: center;
}

/* Intro on first load: each line rises out of a blur. Held while the intro loader shows. */
.hero__content > *,
.hero__scroll {
  animation: rise 1s var(--ease-out) both;
}

.hero__scroll {
  animation-delay: 0.8s;
}

:global(html.is-loading .hero__content > *),
:global(html.is-loading .hero__scroll) {
  animation-play-state: paused;
}

.hero__content > :nth-child(2) {
  animation-delay: 0.12s;
}

.hero__content > :nth-child(3) {
  animation-delay: 0.24s;
}

.hero__content > :nth-child(4) {
  animation-delay: 0.36s;
}

.hero__content > :nth-child(5) {
  animation-delay: 0.48s;
}

.hero__content > :nth-child(6) {
  animation-delay: 0.6s;
}

.hero__prompt {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  /* Accent pulled toward the text colour, so it reads on any part of the surface. */
  color: color-mix(in oklab, var(--accent) 45%, var(--text));
  font-size: 0.875rem;
}

/* The alias: a quiet hairline tag under the title (small, muted, faint base for legibility). */
.hero__aka {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 1.75rem;
  padding: 0 0.625rem;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 30%, transparent);
  color: var(--muted);
  font-size: 0.75rem;
}

.hero__aka-icon {
  width: 0.875rem;
  height: 0.875rem;
  opacity: 0.8;
}

.hero__aka-name {
  color: var(--muted-strong);
  font-weight: 500;
}

.hero__prompt-icon {
  width: 1.125rem;
  height: 1.125rem;
}

.hero__title-row {
  align-self: stretch;
  padding-block: 0.625rem;
}

.hero__title {
  font-size: clamp(2.75rem, 8.4vw, 7.75rem);
  font-weight: 600;
  letter-spacing: -0.045em;
  line-height: 1.04;
  text-wrap: balance;
}

.hero__role {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  color: var(--muted-strong);
  font-size: clamp(1rem, 1.6vw, 1.375rem);
}

.hero__dollar {
  color: var(--text);
}

/* Terminal cursor: a slim solid block that pulses softly instead of hard blinking. */
.hero__caret {
  display: inline-block;
  width: 0.5em;
  height: 1.15em;
  margin-left: 0.125rem;
  border-radius: 1px;
  background: var(--accent);
  animation: blink 1.2s ease-in-out infinite;
}

.hero__intro {
  max-width: 33rem;
  margin-inline: auto;
  color: var(--text);
  font-size: clamp(1rem, 1.3vw, 1.125rem);
  line-height: 1.65;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.75rem 2rem;
  padding: 1rem 1rem 0;
}

.hero__scroll {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.625rem;
  align-self: center;
  text-decoration: none;
}

/* The background is calmed behind the cue (see the shader's calm zones), so plain text reads. */
.hero__scroll .label {
  color: var(--text);
  transition: color 0.3s;
}

.hero__scroll-line {
  transition: background 0.3s;
}

.hero__scroll:hover .hero__scroll-line {
  background: var(--muted);
}

.hero__scroll-line {
  display: block;
  width: 1px;
  height: 3rem;
  background: var(--line-strong);
  overflow: hidden;
}

.hero__scroll-line span {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--accent);
  animation: scroll-cue 2.4s var(--ease-out) infinite;
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.35s var(--ease-out),
    transform 0.45s var(--ease-out),
    filter 0.35s;
}

.swap-enter-from {
  opacity: 0;
  transform: translateY(1rem);
  filter: blur(10px);
}

.swap-leave-to {
  opacity: 0;
  transform: translateY(-0.75rem);
  filter: blur(10px);
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(1.625rem);
    filter: blur(10px);
  }
}

@keyframes blink {
  0%,
  35% {
    opacity: 1;
  }
  55%,
  85% {
    opacity: 0.1;
  }
}

@keyframes scroll-cue {
  0% {
    transform: translateY(-100%);
  }
  60%,
  100% {
    transform: translateY(100%);
  }
}

@media (max-height: 34rem) and (orientation: landscape) {
  .hero__scroll {
    display: none;
  }
}
</style>
