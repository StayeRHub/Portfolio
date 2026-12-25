export interface Project {
  /** i18n key under `projects.items.*` (title, summary) */
  id: string
  /** Shown in the editor tab of the card. */
  file: string
  tags: string[]
  repo?: string
  url?: string
}

// Work at Spring Hotels Group (internal products: no public links), then my own: this site and Art.
// Text lives in i18n/locales/*.json.
export const projects: Project[] = [
  { id: 'helloSpring', file: 'hello-spring/app.vue', tags: ['guest app', 'ai assistant', 'bi', 'multi-hotel'] },
  { id: 'fnbKiosk', file: 'fnb-kiosk/order.vue', tags: ['kiosk', 'self-service', 'f&b'] },
  { id: 'checkinKiosk', file: 'checkin-kiosk/index.vue', tags: ['kiosk', 'payments', 'key cards'] },
  { id: 'transfers', file: 'transfers/api.ts', tags: ['platform', 'integrations'] },
  { id: 'weighing', file: 'weighing/scale.ts', tags: ['hardware', 'xtrem'] },
  {
    id: 'portfolio',
    file: 'portfolio/nuxt.config.ts',
    tags: ['nuxt', 'vue', 'typescript'],
    repo: 'https://github.com/StayeRHub/Portfolio',
    url: 'https://stayerhub.dev/',
  },
  {
    id: 'art',
    file: 'art/index.vue',
    tags: ['photos', 'videos', 'nuxt', 'cloudflare'],
    url: 'https://art.stayerhub.dev/',
  },
]
