<script setup lang="ts">
import { projects } from '~/data/projects'

const { t } = useI18n()
</script>

<template>
  <SectionShell id="projects" index="04" file="projects.vue" measure="right" :title="t('projects.title')">
    <template #detail><CornerArc corner="bl" /></template>
    <ul class="grid hatch well">
      <li v-for="(project, i) in projects" :key="project.id" v-reveal.scale="120 + i * 90" class="grid__item">
        <TraceBox class="trace lift" :speed="240" line-width="260px">
          <UiWindow v-spotlight as="article" :title="project.file" interactive class="project">
            <div class="project__body">
              <h3 class="project__title">{{ t(`projects.items.${project.id}.title`) }}</h3>
              <p class="project__summary">{{ t(`projects.items.${project.id}.summary`) }}</p>
              <ul class="project__tags">
                <li v-for="tag in project.tags" :key="tag"><UiTag>{{ tag }}</UiTag></li>
              </ul>
            </div>
  
            <template v-if="project.repo || project.url" #footer>
              <a v-if="project.repo" :href="project.repo" target="_blank" rel="noopener noreferrer" class="project__link mono">
                <Icon name="tabler:brand-github" class="project__link-icon" aria-hidden="true" />
                {{ t('projects.source') }}
              </a>
              <a v-if="project.url" :href="project.url" target="_blank" rel="noopener noreferrer" class="project__link mono">
                {{ t('projects.live') }}
                <Icon name="lucide:arrow-up-right" class="project__link-icon project__link-icon--arrow" aria-hidden="true" />
              </a>
            </template>
          </UiWindow>
        </TraceBox>
      </li>
    </ul>
  </SectionShell>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
  margin: 0;
  list-style: none;
}

.grid__item,
.project {
  height: 100%;
}

/* Same radius as the card: the trace runs over the card's own border. */
.trace {
  height: 100%;
  border-radius: var(--radius-md);
}

.project__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  padding: 1.5rem;
}

.project__title {
  font-size: 1.375rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.project__summary {
  flex: 1;
  color: var(--muted);
  line-height: 1.6;
}

.project__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.project__link {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 1.5rem;
  font-size: 0.8125rem;
  text-decoration: none;
  transition:
    background 0.25s,
    color 0.25s;
}

.project__link + .project__link {
  border-left: 1px solid var(--line);
}

.project__link:hover {
  background: var(--surface-strong);
  color: var(--accent);
}

.project__link-icon {
  width: 1rem;
  height: 1rem;
  transition: transform 0.35s var(--ease-spring);
}

.project__link:hover .project__link-icon--arrow {
  transform: translate(2px, -2px);
}
</style>
