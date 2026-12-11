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
    <SectionGutter />
    <div class="frame">
      <div v-reveal.scale class="card panel shell">
        <!-- Each section adds its own small detail (a corner arc, a tag, a mark…) here. -->
        <slot name="detail" />
        <header v-reveal class="shell__head">
          <span class="label"><span class="accent">{{ index }}</span> — {{ file }}</span>
          <h2 :id="`${id}-title`" class="shell__title">
            {{ titleParts.head ? `${titleParts.head} ` : '' }}<span class="metal">{{ titleParts.last }}</span>
          </h2>
        </header>
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped>
.shell {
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
