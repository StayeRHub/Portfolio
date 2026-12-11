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

/** Paragraphs under about.bio1, about.bio2…: add a key to every locale to add one. */
const paragraphs = ['bio1', 'bio2', 'bio3', 'bio4']

// The text floats around the editor window and continues under it. Collapsed, it shows the
// window plus a few lines below it; the toggle opens the rest.
const PEEK_LINES = 4
const clip = ref<HTMLElement | null>(null)
const flow = ref<HTMLElement | null>(null)
const card = ref<{ $el: HTMLElement } | null>(null)
const expanded = ref(false)
const collapsedHeight = ref(0)
const fullHeight = ref(0)
const clampable = computed(() => collapsedHeight.value > 0 && fullHeight.value > collapsedHeight.value)

function measure() {
  const cardEl = card.value?.$el
  const flowEl = flow.value
  if (!cardEl || !flowEl) return
  const line = parseFloat(getComputedStyle(flowEl).lineHeight) || 28
  // Both offsets come from the same positioned ancestor (the section card); layout boxes, so
  // the reveal transforms don't skew them.
  const peek = cardEl.offsetTop - flowEl.offsetTop + cardEl.offsetHeight + PEEK_LINES * line
  fullHeight.value = flowEl.offsetHeight
  // Not worth hiding less than two lines: show everything then.
  collapsedHeight.value = fullHeight.value - peek > 2 * line ? Math.round(peek) : 0
}

let observer: ResizeObserver | undefined
onMounted(() => {
  measure()
  if (!('ResizeObserver' in window) || !flow.value) return
  observer = new ResizeObserver(measure)
  observer.observe(flow.value)
})
onBeforeUnmount(() => observer?.disconnect())

function toggle() {
  expanded.value = !expanded.value
  if (expanded.value || !clip.value) return
  // Closing from far down: bring the start of the text back into view.
  const top = clip.value.getBoundingClientRect().top
  if (top < 0) window.scrollTo({ top: window.scrollY + top - window.innerHeight * 0.25, behavior: 'smooth' })
}
</script>

<template>
  <SectionShell id="about" index="01" file="about.md" gutter-measure="width" :title="t('about.title')">
    <template #detail><CornerArc corner="tr" /></template>
    <div class="about">
      <div
        id="about-text"
        ref="clip"
        class="about__clip"
        :class="{ 'is-clamped': clampable && !expanded }"
        :style="clampable ? { maxHeight: `${expanded ? fullHeight : collapsedHeight}px` } : undefined"
      >
        <div ref="flow" class="about__flow">
          <UiWindow ref="card" v-reveal.scale="200" title="profile.ts" class="about__card">
            <pre class="code"><code><span class="code__kw">export const</span> me = {
<template v-for="fact in facts" :key="fact.key">  {{ fact.key }}: <span class="code__str">'{{ fact.value }}'</span>,
</template>}</code></pre>
          </UiWindow>
          <p v-for="(key, i) in paragraphs" :key="key" v-reveal="100 + i * 60">{{ t(`about.${key}`) }}</p>
        </div>
      </div>

      <UiMoreToggle
        v-if="clampable"
        :expanded="expanded"
        controls="about-text"
        :more="t('about.more')"
        :less="t('about.less')"
        @toggle="toggle"
      />
    </div>
  </SectionShell>
</template>

<style scoped>
/* The fade at the bottom of the collapsed text, animated away as it opens. */
@property --about-fade {
  syntax: '<length>';
  inherits: false;
  initial-value: 0px;
}

.about {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.25rem;
}

.about__clip {
  --about-fade: 0px;
  width: 100%;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(#000 calc(100% - var(--about-fade)), transparent);
  mask-image: linear-gradient(#000 calc(100% - var(--about-fade)), transparent);
  transition:
    max-height 0.7s var(--ease-out),
    --about-fade 0.7s var(--ease-out);
}

.about__clip.is-clamped {
  --about-fade: 5rem;
}

/* A block formatting context, so the floated window counts towards its height. */
.about__flow {
  display: flow-root;
  color: var(--muted);
  font-size: clamp(1rem, 1.3vw, 1.125rem);
  line-height: 1.7;
}

.about__flow p + p {
  margin-top: 1.25rem;
}

.about__flow p:first-of-type {
  color: var(--text);
}

/* The window floats right: the text runs beside it, then on under it at full width. */
.about__card {
  float: right;
  width: min(46%, 40rem);
  margin: 0 0 1.5rem clamp(2rem, 5vw, 4rem);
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

/* Narrow screens: no room beside the window, so it sits above the text. */
@media (max-width: 56rem) {
  .about__card {
    float: none;
    width: auto;
    margin: 0 0 2rem;
  }
}
</style>
