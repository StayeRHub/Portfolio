<script setup lang="ts">
import { experience, type ExperienceItem } from '~/data/experience'

const { t, tm, rt, locale } = useI18n()

// "Now" for the durations: the build time in the pre-rendered page (carried in the payload so
// hydration matches), then the visitor's clock once the page runs.
const now = useState('experience-now', () => Date.now())
onMounted(() => {
  now.value = Date.now()
})

function parseMonth(value: string) {
  const [y, m] = value.split('-').map(Number)
  return { y: y ?? 0, m: m ?? 1 }
}

/** "Jun 2023", in the page's language. */
function formatMonth(value: string) {
  const { y, m } = parseMonth(value)
  return new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric' }).format(new Date(y, m - 1, 1))
}

/** "3 years, 7 months", counting the start and current month like LinkedIn does. */
function duration(item: ExperienceItem) {
  const start = parseMonth(item.start)
  const today = new Date(now.value)
  const end = item.end ? parseMonth(item.end) : { y: today.getFullYear(), m: today.getMonth() + 1 }
  const months = Math.max(1, (end.y - start.y) * 12 + (end.m - start.m) + 1)
  const unit = (n: number, u: 'year' | 'month') =>
    new Intl.NumberFormat(locale.value, { style: 'unit', unit: u, unitDisplay: 'long' }).format(n)
  const parts = [Math.floor(months / 12), months % 12]
    .map((n, i) => (n ? unit(n, i ? 'month' : 'year') : ''))
    .filter(Boolean)
  return new Intl.ListFormat(locale.value, { type: 'unit', style: 'long' }).format(parts)
}

function projectTitle(key: string) {
  return key.startsWith('extra.') ? t(`experience.${key}`) : t(`projects.items.${key}.title`)
}

function details(id: string): string[] {
  // Typed loosely on purpose: the typed message tree is too deep for TypeScript here.
  const list: unknown = (tm as (key: string) => unknown)(`experience.items.${id}.details`)
  return Array.isArray(list) ? list.map((line) => rt(line)) : []
}

const open = ref<Record<string, boolean>>({})
</script>

<template>
  <SectionShell id="experience" index="03" file="experience.log" gutter-measure="right" :title="t('experience.title')">
    <ol class="timeline">
      <li v-for="(item, i) in experience" :key="item.id" v-reveal="100 + i * 100" class="timeline__item">
        <div class="timeline__rail" aria-hidden="true">
          <span class="timeline__node" :class="{ 'is-current': !item.end }" />
          <span class="timeline__line" />
        </div>
        <div class="timeline__body">
          <span class="timeline__date mono">
            <span>
              <time :datetime="item.start">{{ formatMonth(item.start) }}</time> —
              <time v-if="item.end" :datetime="item.end">{{ formatMonth(item.end) }}</time>
              <template v-else>{{ t('experience.present') }}</template>
            </span>
            <span class="timeline__span">{{ duration(item) }}</span>
            <!-- The current job is where git's HEAD points. -->
            <span v-if="!item.end" class="timeline__head" aria-hidden="true">HEAD → main</span>
          </span>
          <h3 class="timeline__role">
            {{ t(`experience.items.${item.id}.role`) }}
            <span class="timeline__company">· {{ t(`experience.items.${item.id}.company`) }}</span>
          </h3>
          <p class="timeline__summary">{{ t(`experience.items.${item.id}.summary`) }}</p>

          <div class="timeline__group">
            <span class="label">{{ t('experience.projects') }}[]</span>
            <ul class="timeline__tags">
              <li v-for="key in item.projects" :key="key"><UiTag>{{ projectTitle(key) }}</UiTag></li>
            </ul>
          </div>

          <template v-if="details(item.id).length">
            <div
              :id="`${item.id}-details`"
              class="timeline__details"
              :class="{ 'is-open': open[item.id] }"
              :inert="!open[item.id]"
            >
              <div class="timeline__details-inner">
                <div class="timeline__group">
                  <span class="label">{{ t('experience.responsibilities') }}[]</span>
                  <ul class="timeline__list">
                    <li v-for="(line, j) in details(item.id)" :key="j">{{ line }}</li>
                  </ul>
                </div>
              </div>
            </div>
            <UiMoreToggle
              :expanded="!!open[item.id]"
              :controls="`${item.id}-details`"
              :more="t('experience.more')"
              :less="t('experience.less')"
              @toggle="open[item.id] = !open[item.id]"
            />
          </template>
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

/* Time in the role, after the dates: set off by a short rule. */
.timeline__span {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--muted-strong);
}

.timeline__span::before {
  content: '';
  width: 1rem;
  height: 1px;
  background: var(--line-strong);
}

.timeline__group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

/* Closed, the details take no height; opening grows them to their natural height. */
.timeline__details {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 0.6s var(--ease-out),
    opacity 0.4s var(--ease-out);
}

.timeline__details.is-open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.timeline__details-inner {
  min-height: 0;
  overflow: hidden;
}

.timeline__list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--muted);
  line-height: 1.6;
}

/* Bullets as small steel squares, like the timeline's nodes. */
.timeline__list li {
  position: relative;
  padding-left: 1.25rem;
}

.timeline__list li::before {
  content: '';
  position: absolute;
  top: 0.6em;
  left: 0.125rem;
  width: 5px;
  height: 5px;
  border: 1px solid var(--accent);
}

.timeline__body > .more {
  align-self: flex-start;
  margin-top: 0.25rem;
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
