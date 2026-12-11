export interface ExperienceItem {
  /** i18n key under `experience.items.*` (role, company, summary, details[]) */
  id: string
  /** Year and month, `YYYY-MM`. */
  start: string
  /** `YYYY-MM`, or null = current position */
  end: string | null
  /**
   * What was built there: keys under `projects.items.*` (shown by their title), or under
   * `experience.extra.*` for work without its own project card.
   */
  projects: string[]
}

// From the LinkedIn profile. Text lives in i18n/locales/*.json.
export const experience: ExperienceItem[] = [
  {
    id: 'springHotels',
    start: '2023-06',
    end: null,
    projects: ['helloSpring', 'fnbKiosk', 'checkinKiosk', 'transfers', 'weighing', 'extra.internalTools'],
  },
]
