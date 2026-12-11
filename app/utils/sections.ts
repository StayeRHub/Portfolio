/** Page sections, top to bottom. Each id is an anchor and an i18n key under `nav.*`. */
export const SECTION_IDS = ['hero', 'about', 'skills', 'experience', 'projects', 'contact'] as const

export type SectionId = (typeof SECTION_IDS)[number]

/** Sections linked from the header (the hero is reached through the logo). */
export const NAV_IDS = SECTION_IDS.filter((id): id is Exclude<SectionId, 'hero'> => id !== 'hero')
