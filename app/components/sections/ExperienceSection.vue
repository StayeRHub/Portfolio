<script setup lang="ts">
import { experience } from '~/data/experience'

const { t } = useI18n()
</script>

<template>
  <SectionShell id="experience" index="03" file="experience.log" :title="t('experience.title')">
    <ol class="timeline">
      <li v-for="(item, i) in experience" :key="item.id" v-reveal="100 + i * 100" class="timeline__item">
        <div class="timeline__rail" aria-hidden="true">
          <span class="timeline__node" :class="{ 'is-current': !item.end }" />
          <span class="timeline__line" />
        </div>
        <div class="timeline__body">
          <span class="timeline__date mono">
            {{ item.start }} — {{ item.end ?? t('experience.present') }}
            <!-- The current job is where git's HEAD points. -->
            <span v-if="!item.end" class="timeline__head" aria-hidden="true">HEAD → main</span>
          </span>
          <h3 class="timeline__role">
            {{ t(`experience.items.${item.id}.role`) }}
            <span class="timeline__company">· {{ t(`experience.items.${item.id}.company`) }}</span>
          </h3>
          <p class="timeline__summary">{{ t(`experience.items.${item.id}.summary`) }}</p>
          <ul class="timeline__tags">
            <li v-for="tag in item.tags" :key="tag"><UiTag>{{ tag }}</UiTag></li>
          </ul>
        </div>
      </li>
    </ol>
  </SectionShell>
</template>

<style scoped>
.timeline {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
  max-width: 50rem;
}

.timeline__item {
  display: grid;
  grid-template-columns: 0.875rem minmax(0, 1fr);
  column-gap: clamp(1rem, 3vw, 1.75rem);
}

.timeline__rail {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.timeline__node {
  position: relative;
  width: 9px;
  height: 9px;
  margin-top: 0.4rem;
  border: 1px solid var(--accent);
}

.timeline__node.is-current {
  border-color: var(--accent);
  background: var(--accent);
}

/* The current job pings: a ring that grows out of the node and fades, over and over. */
.timeline__node.is-current::before,
.timeline__node.is-current::after {
  content: '';
  position: absolute;
  inset: -1px;
  border: 1px solid var(--accent);
  animation: ping 2.4s var(--ease-out) infinite;
}

.timeline__node.is-current::after {
  animation-delay: 1.2s;
}

@keyframes ping {
  0% {
    opacity: 0.9;
    transform: scale(1);
  }
  70%,
  100% {
    opacity: 0;
    transform: scale(3.2);
  }
}

.timeline__line {
  flex: 1;
  width: 1px;
  margin-top: 0.5rem;
  background: var(--line-strong);
}

.timeline__item:last-child .timeline__line {
  background: linear-gradient(var(--line-strong), transparent);
}

.timeline__body {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding-bottom: clamp(2rem, 4vw, 3rem);
}

.timeline__date {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem 0.75rem;
  color: var(--muted);
  font-size: 0.75rem;
}

.timeline__head {
  padding: 0.0625rem 0.5rem;
  border: 1px solid color-mix(in oklab, var(--accent) 55%, transparent);
  border-radius: 999px;
  color: var(--accent);
  font-size: 0.6875rem;
  letter-spacing: 0.02em;
}

.timeline__role {
  font-size: clamp(1.125rem, 1.6vw, 1.375rem);
  font-weight: 600;
  letter-spacing: -0.015em;
}

.timeline__company {
  color: var(--muted);
  font-weight: 400;
}

.timeline__summary {
  color: var(--muted);
  line-height: 1.65;
}

.timeline__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.25rem 0 0;
  padding: 0;
  list-style: none;
}
</style>
