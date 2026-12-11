export interface Project {
  /** i18n key under `projects.items.*` (title, summary) */
  id: string
  /** Shown in the editor tab of the card. */
  file: string
  tags: string[]
  repo?: string
  url?: string
}

// TODO: replace the placeholders; add the text in i18n/locales/*.json.
export const projects: Project[] = [
  {
    id: 'portfolio',
    file: 'portfolio/nuxt.config.ts',
    tags: ['nuxt', 'vue', 'typescript'],
    repo: 'https://github.com/StayeRHub/Portfolio',
    url: 'https://stayerhub.dev/',
  },
  { id: 'project2', file: 'project-two/index.ts', tags: ['[tag]', '[tag]'] },
  { id: 'project3', file: 'project-three/index.ts', tags: ['[tag]', '[tag]'] },
]
