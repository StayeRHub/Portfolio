<script setup lang="ts">
/**
 * A page section: the hatched gutter above it, then a rounded card in the content column
 * (tinted and blurred for contrast) holding the mono file label, the heading and the content.
 * The `detail` slot holds the section's own small decoration, so no two cards look stamped alike.
 */
const props = defineProps<{
  id: SectionId
  index: string
  file: string
  title: string
  /** Drawing-style dimension of the card's height, in the left or right margin (wide screens). */
  measure?: 'left' | 'right'
  /** Dimension on the gutter above the card (see SectionGutter). */
  gutterMeasure?: 'width' | 'left' | 'right'
}>()

// The title's last word gets the metal gradient: one styled word per heading.
const titleParts = computed(() => {
  const words = props.title.trim().split(/\s+/)
  const last = words.pop() ?? ''
  return { head: words.join(' '), last }
})
</script>

<template>
  <section :id="id" class="section" :aria-labelledby="`${id}-title`">
    <SectionGutter :measure="gutterMeasure" />
    <div class="frame">
      <PlanDimension
        v-if="measure"
        axis="y"
        class="shell__dim"
        :offset="measure === 'left' ? '-2.5rem' : 'calc(100% + 2.5rem)'"
      />
      <!-- One glowing line keeps travelling round every section card's border. -->
      <TraceBox
        v-reveal.scale
        class="card panel"
        :animated-only-on-hover="false"
        :line-count="1"
        :speed="150"
        line-width="320px"
        border-width="2px"
        line-color="var(--shell-trace)"
        highlight-color="var(--shell-trace-hi)"
      >
        <div class="shell">
          <!-- Each section can add its own small detail (a tag, a mark…) here. -->
          <slot name="detail" />
          <header v-reveal class="shell__head">
            <span class="label"><span class="accent">{{ index }}</span> — {{ file }}</span>
            <h2 :id="`${id}-title`" class="shell__title">
              {{ titleParts.head ? `${titleParts.head} ` : '' }}<span class="metal">{{ titleParts.last }}</span>
            </h2>
          </header>
          <slot />
        </div>
      </TraceBox>
    </div>
  </section>
</template>

<style scoped>
/* The height dimension sits in the margin, so it shows only where there is room for it. */
.shell__dim {
  display: none;
}

@media (min-width: 86rem) {
  .shell__dim {
    display: block;
  }
}

/* The trace's colours: steel with a light glint on the dark theme, plain white on the light one
   (the shared --trace-hi is dark there, for the small cards). */
.frame {
  --shell-trace: var(--trace);
  --shell-trace-hi: var(--trace-hi);
}

html.light .frame {
  --shell-trace: rgb(255 255 255 / 0.85);
  --shell-trace-hi: #fff;
}

.shell {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: clamp(2.5rem, 5vw, 3.5rem);
  padding: clamp(3.5rem, 8vw, 6rem) clamp(1.25rem, 3.5vw, 2.5rem);
}

.shell__head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  max-width: 45rem;
}

.shell__title {
  font-size: clamp(2rem, 4vw, 3.25rem);
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 1.05;
  text-wrap: balance;
}
</style>
