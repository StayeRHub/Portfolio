<script setup lang="ts">
import { SETTINGS_HEAD_SCRIPT } from '~/composables/useSettings'
import { INTRO_HEAD_SCRIPT } from '~/utils/intro'

const { t } = useI18n()
const config = useRuntimeConfig()
const localeHead = useLocaleHead()

useHead(() => ({
  htmlAttrs: {
    lang: localeHead.value.htmlAttrs?.lang,
    dir: localeHead.value.htmlAttrs?.dir,
  },
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: `${config.app.baseURL}favicon.svg` },
    ...(localeHead.value.link ?? []),
  ],
  meta: [...(localeHead.value.meta ?? [])],
  // Applies saved settings (motion, contrast, text size…) and starts the intro, before the first paint.
  script: [
    { innerHTML: SETTINGS_HEAD_SCRIPT, tagPosition: 'head' },
    { innerHTML: INTRO_HEAD_SCRIPT, tagPosition: 'head' },
    // Hides the browser's scrollbar (AppScrollbar draws the page's own); without JS it stays.
    { innerHTML: "document.documentElement.classList.add('custom-scrollbar')", tagPosition: 'head' },
  ],
}))

useSeoMeta({
  title: () => t('meta.title'),
  description: () => t('meta.description'),
  ogTitle: () => t('meta.title'),
  ogDescription: () => t('meta.description'),
  ogType: 'website',
  twitterCard: 'summary',
})
</script>

<template>
  <a class="skip-link" href="#main">{{ t('nav.skip') }}</a>
  <AppBackground />
  <AppLoader />
  <AppHeader />
  <SectionIndicator />
  <!-- tabindex -1: the skip link moves keyboard focus here, not only the scroll position. -->
  <main id="main" tabindex="-1">
    <NuxtPage />
  </main>
  <AppFooter />
  <AppScrollbar />
</template>
