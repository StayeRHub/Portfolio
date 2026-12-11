export interface Skill {
  name: string
  /** Iconify name from Tabler, Lucide or Heroicons. */
  icon?: string
}

export interface SkillGroup {
  /** i18n key under `skills.groups.*` */
  id: 'frontend' | 'backend' | 'ai'
  items: Skill[]
}

// From the LinkedIn profile: the stack used day to day.
export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    items: [
      { name: 'Vue', icon: 'tabler:brand-vue' },
      { name: 'Nuxt', icon: 'tabler:brand-nuxt' },
      { name: 'TypeScript', icon: 'tabler:brand-typescript' },
      { name: 'JavaScript', icon: 'tabler:brand-javascript' },
      { name: 'Tailwind CSS', icon: 'tabler:brand-tailwind' },
    ],
  },
  {
    id: 'backend',
    items: [
      { name: 'Node.js', icon: 'tabler:brand-nodejs' },
      { name: 'Express', icon: 'tabler:api' },
      { name: 'Prisma', icon: 'tabler:brand-prisma' },
      { name: 'SQL Server', icon: 'tabler:database' },
      { name: 'Docker', icon: 'tabler:brand-docker' },
    ],
  },
  {
    id: 'ai',
    items: [
      { name: 'LLMs', icon: 'tabler:sparkles' },
      { name: 'MCP servers', icon: 'tabler:plug-connected' },
      { name: 'Prompt engineering', icon: 'tabler:prompt' },
    ],
  },
]
