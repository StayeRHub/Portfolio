<script setup lang="ts">
import { skillGroups } from '~/data/skills'

const { t } = useI18n()

// The well is drawn as if selected in a design tool: corner handles and its live size.
const well = ref<HTMLElement | null>(null)
const size = ref('')
let observer: ResizeObserver | undefined
onMounted(() => {
  if (!well.value || !('ResizeObserver' in window)) return
  observer = new ResizeObserver(([entry]) => {
    const box = entry?.borderBoxSize?.[0]
    if (box) size.value = `${Math.round(box.inlineSize)} × ${Math.round(box.blockSize)}`
  })
  observer.observe(well.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <SectionShell id="skills" index="02" file="skills.ts" measure="left" :title="t('skills.title')">
    <div class="selection">
      <i v-for="c in ['tl', 'tr', 'bl', 'br']" :key="c" class="selection__handle" :class="`is-${c}`" aria-hidden="true" />
      <span v-if="size" class="selection__size mono" aria-hidden="true">{{ size }}</span>
    <div ref="well" class="cells hatch well">
      <div v-for="(group, i) in skillGroups" :key="group.id" v-reveal.scale="120 + i * 90" class="cells__item">
        <TraceBox class="trace lift" :speed="240">
          <div v-spotlight class="cell">
            <span class="label">{{ t(`skills.groups.${group.id}`) }}[]</span>
            <ul class="cell__list">
              <li v-for="skill in group.items" :key="skill.name">
                <UiTag :icon="skill.icon">{{ skill.name }}</UiTag>
              </li>
            </ul>
          </div>
        </TraceBox>
      </div>
    </div>
    </div>
  </SectionShell>
</template>

<style scoped>
/* "Selected" frame: small square handles on the well's corners and a size badge under it. */
.selection {
  position: relative;
}

.selection__handle {
  position: absolute;
  z-index: 1;
  width: 7px;
  height: 7px;
  border: 1px solid var(--accent);
  background: var(--bg);
}

.selection__handle.is-tl {
  top: -3px;
  left: -3px;
}

.selection__handle.is-tr {
  top: -3px;
  right: -3px;
}

.selection__handle.is-bl {
  bottom: -3px;
  left: -3px;
}

.selection__handle.is-br {
  bottom: -3px;
  right: -3px;
}

.selection__size {
  position: absolute;
  z-index: 1;
  bottom: 0;
  left: 50%;
  padding: 0.125rem 0.375rem;
  border-radius: 3px;
  background: var(--accent);
  color: var(--bg);
  font-size: 0.625rem;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  transform: translate(-50%, 50%);
}

/* Rounded cells with hatched bars showing in the gaps between them. */
.cells {
  display: grid;
  /* Two rows on six tracks: the first three groups take two tracks each, the last two take
     three, so both rows fill the width. */
  grid-template-columns: repeat(6, minmax(0, 1fr));
}

.cells__item {
  grid-column: span 2;
}

.cells__item:nth-child(n + 4) {
  grid-column: span 3;
}

/* Medium screens: two per row, the odd one out spans the row. */
@media (max-width: 64rem) {
  .cells {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cells__item,
  .cells__item:nth-child(n + 4) {
    grid-column: span 1;
  }

  .cells__item:last-child:nth-child(odd) {
    grid-column: span 2;
  }
}

@media (max-width: 40rem) {
  .cells {
    grid-template-columns: minmax(0, 1fr);
  }

  .cells__item,
  .cells__item:nth-child(n + 4),
  .cells__item:last-child:nth-child(odd) {
    grid-column: auto;
  }
}

/* Same radius as the card: the trace runs over the card's own border. */
.cells__item {
  min-width: 0;
}

.trace {
  height: 100%;
  border-radius: var(--radius-md);
}

.cell {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
  padding: clamp(1.375rem, 3vw, 2rem);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-md);
  background: var(--cell-bg);
  transition:
    background 0.3s,
    border-color 0.3s;
}

.cell:hover {
  background: var(--cell-bg-hover);
  border-color: color-mix(in oklab, var(--accent) 50%, transparent);
}

.cell__list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
