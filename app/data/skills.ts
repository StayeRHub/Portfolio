export interface Skill {
  name: string
  /** Iconify name from Tabler, Lucide or Heroicons. */
  icon?: string
}

export interface SkillGroup {
  /** i18n key under `skills.groups.*` */
  id: 'frontend' | 'backend' | 'ai' | 'other' | 'life'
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
      { name: 'Chatbots', icon: 'tabler:robot' },
    ],
  },
  {
    id: 'other',
    items: [
      { name: 'Git', icon: 'tabler:brand-git' },
      { name: 'GitHub', icon: 'tabler:brand-github' },
      { name: 'GitLab', icon: 'tabler:brand-gitlab' },
      { name: 'VS Code', icon: 'tabler:brand-vscode' },
      { name: 'Kiosks & desktop apps', icon: 'tabler:device-desktop' },
      { name: 'Hardware integration', icon: 'tabler:cpu' },
      { name: 'Payments', icon: 'tabler:credit-card' },
    ],
  },
  {
    // Outside development: video editing, documents and teamwork.
    id: 'life',
    items: [
      { name: 'DaVinci Resolve', icon: 'tabler:movie' },
      { name: 'SharePoint', icon: 'tabler:brand-office' },
    ],
  },
]
