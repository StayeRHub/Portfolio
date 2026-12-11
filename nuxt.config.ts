// https://nuxt.com/docs/api/configuration/nuxt-config
const siteUrl = "https://stayerhub.dev";

// Cloudflare Web Analytics site token (dash.cloudflare.com -> Analytics & Logs -> Web Analytics).
// It is public: it ends up in the page source. Empty = no analytics script.
const cfAnalyticsToken = "a3478bc45ada4898b58e911915b82cca";

const locales = [
  { code: "en", language: "en-US", name: "English", file: "en.json" },
  { code: "es", language: "es-ES", name: "Español", file: "es.json" },
  { code: "de", language: "de-DE", name: "Deutsch", file: "de.json" },
  { code: "fr", language: "fr-FR", name: "Français", file: "fr.json" },
  { code: "it", language: "it-IT", name: "Italiano", file: "it.json" },
  { code: "ru", language: "ru-RU", name: "Русский", file: "ru.json" },
  { code: "pt", language: "pt-PT", name: "Português", file: "pt.json" },
];

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  modules: ["@nuxtjs/i18n", "@nuxtjs/color-mode", "@nuxt/fonts", "@nuxt/icon"],

  // Component names come from the file name only (`components/ui/UiButton.vue` -> <UiButton>).
  components: [{ path: "~/components", pathPrefix: false }],

  css: ["~/assets/css/main.css"],

  app: {
    head: {
      viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
      meta: [{ name: "theme-color", content: "#0a0e14" }],
      // Cookieless visitor stats, so no consent banner is needed.
      script: cfAnalyticsToken
        ? [
            {
              src: "https://static.cloudflareinsights.com/beacon.min.js",
              defer: true,
              "data-cf-beacon": JSON.stringify({ token: cfAnalyticsToken }),
            },
          ]
        : [],
    },
  },

  colorMode: {
    preference: "system",
    fallback: "dark",
    classSuffix: "",
    storageKey: "portfolio-theme",
  },

  i18n: {
    baseUrl: siteUrl,
    strategy: "prefix_except_default",
    defaultLocale: "en",
    locales,
    // English at the root for everyone; other languages only through the switcher (their own URLs).
    detectBrowserLanguage: false,
  },

  fonts: {
    families: [
      { name: "Geist", provider: "google", weights: ["300 700"] },
      { name: "Geist Mono", provider: "google", weights: ["400 600"] },
    ],
    defaults: {
      subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
    },
  },

  icon: {
    mode: "svg",
    // Fully static: icons render at build time and are bundled for the browser, no icon API calls.
    provider: { server: "server", client: "none" },
    serverBundle: "local",
    clientBundle: {
      scan: true,
      // Icons whose names come from data files or computed values, which the scan can miss.
      icons: [
        "lucide:sun",
        "lucide:moon",
        "lucide:monitor",
        "lucide:menu",
        "lucide:x",
        "lucide:mail",
        "lucide:code-xml",
        "lucide:arrow-up",
        "lucide:arrow-up-right",
        "lucide:settings-2",
        "lucide:rotate-ccw",
        "tabler:brand-vue",
        "tabler:brand-nuxt",
        "tabler:brand-typescript",
        "tabler:brand-javascript",
        "tabler:brand-tailwind",
        "tabler:brand-nodejs",
        "tabler:api",
        "tabler:brand-prisma",
        "tabler:database",
        "tabler:brand-docker",
        "tabler:sparkles",
        "tabler:plug-connected",
        "tabler:prompt",
        "tabler:layers-subtract",
        "tabler:brand-vite",
        "tabler:server-2",
        "tabler:git-merge",
        "tabler:message-chatbot",
        "tabler:brand-github",
        "tabler:brand-linkedin",
      ],
      sizeLimitKb: 256,
    },
    fallbackToApi: false,
  },

  nitro: {
    // Always a plain static site. Without this, Nitro detects Cloudflare's build machine and picks a Cloudflare preset.
    preset: 'static',
    prerender: {
      crawlLinks: true,
      routes: [
        "/",
        ...locales.filter((l) => l.code !== "en").map((l) => `/${l.code}`),
      ],
    },
  },
});
