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
      { name: 'Pinia', icon: 'tabler:layers-subtract' },
      { name: 'Vite', icon: 'tabler:brand-vite' },
      { name: 'Tailwind CSS', icon: 'tabler:brand-tailwind' },
    ],
  },
  {
    id: 'backend',
    items: [
      { name: 'Node.js', icon: 'tabler:brand-nodejs' },
      { name: 'Express', icon: 'tabler:server-2' },
      { name: 'Prisma', icon: 'tabler:brand-prisma' },
      { name: 'SQL Server', icon: 'tabler:database' },
      { name: 'REST APIs', icon: 'tabler:api' },
      { name: 'Docker', icon: 'tabler:brand-docker' },
      { name: 'GitHub Actions', icon: 'tabler:git-merge' },
    ],
  },
  {
    id: 'ai',
    items: [
      { name: 'LLMs', icon: 'tabler:sparkles' },
      { name: 'MCP', icon: 'tabler:plug-connected' },
      { name: 'Prompt engineering', icon: 'tabler:prompt' },
      { name: 'AI assistants', icon: 'tabler:message-chatbot' },
    ],
  },
]
