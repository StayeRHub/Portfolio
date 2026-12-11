export interface ExperienceItem {
  /** i18n key under `experience.items.*` (role, company, summary) */
  id: string
  start: string
  /** null = current position */
  end: string | null
  tags: string[]
}

// From the LinkedIn profile. Text lives in i18n/locales/*.json.
export const experience: ExperienceItem[] = [
  { id: 'springHotels', start: '2023', end: null, tags: ['full-stack', 'web', 'desktop', 'architecture'] },
]
