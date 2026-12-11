<script setup lang="ts">
import { profile } from '~/data/profile'

/**
 * Site footer. Not a card: the content column itself continues past the last section, square,
 * tinted like the section panels, and fades out into the background at the very bottom (the
 * mirror of the hero, whose guide lines fade in from the top).
 */
const { t } = useI18n()
const { navigateTo } = useScrollState()
const year = new Date().getFullYear()

const links = computed(() => [
  { href: profile.github, label: 'GitHub', icon: 'tabler:brand-github', external: true },
  { href: profile.linkedin, label: 'LinkedIn', icon: 'tabler:brand-linkedin', external: true },
  { href: `mailto:${profile.email}`, label: t('footer.email'), icon: 'lucide:mail', external: false },
  { href: profile.repo, label: t('footer.siteSource'), icon: 'lucide:code-xml', external: true },
])
</script>

<template>
  <footer class="footer">
    <SectionGutter />
    <div class="frame footer__frame">
      <div class="footer__main">
        <div class="footer__brand">
          <a href="#hero" class="footer__logo mono" @click="navigateTo('hero')">
            <span aria-hidden="true">&lt;</span>{{ profile.initials }}<span aria-hidden="true">&nbsp;/&gt;</span><span class="sr-only">, {{ profile.name }}: {{ t('footer.top') }}</span>
          </a>
          <p class="footer__name">{{ profile.name }}</p>
          <p class="footer__role mono">{{ t('hero.role') }}</p>
        </div>

        <nav class="footer__col" :aria-label="t('nav.footer')">
          <span class="label">{{ t('nav.sections') }}</span>
          <ul class="footer__list">
            <li v-for="id in NAV_IDS" :key="id">
              <a :href="`#${id}`" class="footer__link" @click="navigateTo(id)">{{ t(`nav.${id}`) }}</a>
            </li>
          </ul>
        </nav>

        <div class="footer__col">
          <span class="label">{{ t('footer.elsewhere') }}</span>
          <ul class="footer__list">
            <li v-for="link in links" :key="link.href">
              <a
                :href="link.href"
                class="footer__link"
                :target="link.external ? '_blank' : undefined"
                :rel="link.external ? 'noopener noreferrer' : undefined"
              >
                <Icon :name="link.icon" class="footer__icon" aria-hidden="true" />
                {{ link.label }}
                <Icon v-if="link.external" name="lucide:arrow-up-right" class="footer__icon footer__icon--out" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="guide-x footer__bar mono">
        <span>{{ t('footer.rights', { year, name: profile.name }) }}</span>
        <a href="#hero" class="footer__top" @click="navigateTo('hero')">
          {{ t('footer.top') }}
          <Icon name="lucide:arrow-up" class="footer__icon footer__icon--up" aria-hidden="true" />
        </a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  z-index: 1;
}

/* The column runs to the bottom of the page; its tint and guide lines fade out over the last
   stretch, so the page ends on open background instead of a hard edge. */
.footer__frame {
  --fade: clamp(4rem, 12vh, 7rem);
  isolation: isolate;
  padding-bottom: max(var(--fade), env(safe-area-inset-bottom));
  border-image: linear-gradient(to bottom, var(--line) calc(100% - var(--fade)), transparent) 1;
}

/* The panel tint lives on a layer behind the content, so only it is faded (the full-width
   line above the bar must not be clipped by the mask). */
.footer__frame::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--panel);
  -webkit-backdrop-filter: blur(var(--panel-blur)) saturate(120%);
  backdrop-filter: blur(var(--panel-blur)) saturate(120%);
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - var(--fade)), transparent);
  mask-image: linear-gradient(to bottom, #000 calc(100% - var(--fade)), transparent);
}

.footer__main {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: 2.5rem clamp(1.5rem, 4vw, 3rem);
  padding: clamp(2.5rem, 6vw, 4rem) clamp(1.25rem, 3.5vw, 2.5rem);
}

.footer__brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.375rem;
}

/* Links here are at least 24px tall (WCAG 2.2 target size). */
.footer__logo {
  display: inline-flex;
  align-items: center;
  min-height: 1.75rem;
  margin-bottom: 0.625rem;
  font-size: 0.8125rem;
  font-weight: 600;
  text-decoration: none;
}

.footer__name {
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.footer__role {
  color: var(--muted);
  font-size: 0.8125rem;
}

.footer__col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.footer__list {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer__link,
.footer__top {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--muted-strong);
  text-decoration: none;
  transition: color 0.25s;
}

.footer__link {
  font-size: 0.9375rem;
}

.footer__link:hover,
.footer__top:hover {
  color: var(--text);
}

.footer__icon {
  width: 1rem;
  height: 1rem;
  flex: none;
  transition: transform 0.35s var(--ease-out);
}

.footer__icon--out {
  width: 0.875rem;
  height: 0.875rem;
  color: var(--muted);
}

.footer__link:hover .footer__icon--out {
  transform: translate(2px, -2px);
}

.footer__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding: 1.375rem clamp(1.25rem, 3.5vw, 2.5rem);
  color: var(--muted);
  font-size: 0.75rem;
}

/* Only the line above the bar. */
.footer__bar::after {
  display: none;
}

.footer__top {
  min-height: 1.75rem;
  color: var(--muted);
}

.footer__icon--up {
  width: 0.875rem;
  height: 0.875rem;
}

.footer__top:hover .footer__icon--up {
  transform: translateY(-3px);
}

@media (max-width: 48rem) {
  .footer__main {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .footer__brand {
    grid-column: 1 / -1;
  }
}

@media (max-width: 30rem) {
  .footer__bar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
