<script setup lang="ts">
import { profile } from '~/data/profile'

const { t } = useI18n()
</script>

<template>
  <section id="contact" class="section" aria-labelledby="contact-title">
    <SectionGutter />
    <div class="frame">
      <div v-reveal.scale class="card panel contact">
        <div class="contact__inner">
          <span v-reveal class="label"><span class="accent">05</span> — contact.md</span>
          <h2 id="contact-title" v-reveal="80" class="contact__title">
            <span class="metal">{{ t('contact.title') }}</span>
          </h2>
          <p v-reveal="160" class="contact__text">{{ t('contact.text') }}</p>
          <div v-reveal="240" class="contact__action">
            <UiButton :href="`mailto:${profile.email}`" variant="primary" size="lg" leading-icon="lucide:mail">
              {{ profile.email }}
            </UiButton>
            <UiButton
              :href="profile.linkedin"
              size="lg"
              leading-icon="tabler:brand-linkedin"
              icon="lucide:arrow-up-right"
              external
            >
              LinkedIn
            </UiButton>
          </div>
        </div>
        <!-- An editor's status line: the page is in insert mode, waiting for your message. -->
        <span class="contact__mode mono" aria-hidden="true">-- INSERT --</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact__inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.75rem;
  padding: clamp(4rem, 10vw, 7rem) clamp(1.25rem, 3.5vw, 2.5rem) clamp(3.5rem, 8vw, 5rem);
}

.contact__title {
  font-size: clamp(2.5rem, 6vw, 5.25rem);
  font-weight: 600;
  letter-spacing: -0.045em;
  line-height: 1.04;
  text-wrap: balance;
}

.contact__text {
  max-width: 35rem;
  color: var(--muted);
  font-size: clamp(1rem, 1.3vw, 1.125rem);
  line-height: 1.65;
}

.contact__mode {
  position: absolute;
  bottom: 1.125rem;
  left: clamp(1.25rem, 3.5vw, 2.5rem);
  color: var(--muted);
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.06em;
}

.contact__action {
  display: flex;
  flex-wrap: wrap;
  gap: 1.75rem 2rem;
  padding: 1rem;
  max-width: 100%;
}

.contact__action :deep(.btn) {
  max-width: 100%;
  overflow-wrap: anywhere;
}
</style>
