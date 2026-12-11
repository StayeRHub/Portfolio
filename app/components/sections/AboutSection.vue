<script setup lang="ts">
import { profile } from '~/data/profile'

const { t } = useI18n()

/** Rendered as a TypeScript object in an editor window. */
const facts = computed(() => [
  { key: 'name', value: profile.fullName },
  { key: 'role', value: t('hero.role') },
  { key: 'location', value: t('about.values.location') },
  { key: 'experience', value: t('about.values.experience') },
  { key: 'focus', value: t('about.values.focus') },
])
</script>

<template>
  <SectionShell id="about" index="01" file="about.md" :title="t('about.title')">
    <template #detail><CornerArc corner="tr" /></template>
    <div class="about">
      <div v-reveal="100" class="about__bio">
        <p>{{ t('about.bio1') }}</p>
        <p>{{ t('about.bio2') }}</p>
        <p>{{ t('about.bio3') }}</p>
      </div>

      <UiWindow v-reveal.scale="200" title="profile.ts" class="about__card">
        <pre class="code"><code><span class="code__kw">export const</span> me = {
<template v-for="fact in facts" :key="fact.key">  {{ fact.key }}: <span class="code__str">'{{ fact.value }}'</span>,
</template>}</code></pre>
      </UiWindow>
    </div>
  </SectionShell>
</template>

<style scoped>
.about {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: clamp(2rem, 5vw, 4rem);
  align-items: start;
}

.about__bio {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  color: var(--muted);
  font-size: clamp(1rem, 1.3vw, 1.125rem);
  line-height: 1.7;
}

.about__bio p:first-child {
  color: var(--text);
}

.code {
  margin: 0;
  padding: 1.125rem 1.25rem;
  overflow-x: auto;
  font: 0.8125rem / 1.9 var(--font-mono);
}

/* Phones: wrap long values instead of scrolling the code sideways. */
@media (max-width: 30rem) {
  .code {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
}

.code__kw {
  color: var(--accent);
}

.code__str {
  color: var(--warm);
}

@media (max-width: 56rem) {
  .about {
    grid-template-columns: 1fr;
  }
}
</style>
