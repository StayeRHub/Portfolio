# Portfolio

Single-page portfolio built with Nuxt, fully static (no server), in 7 languages.

- **Stack:** Nuxt 4 · Vue 3 · TypeScript · plain CSS components (no UI library)
- **Modules:** `@nuxtjs/i18n` · `@nuxtjs/color-mode` · `@nuxt/fonts` (Geist, Geist Mono) · `@nuxt/icon` (Tabler, Lucide, Heroicons, bundled locally)
- **Languages:** EN (default, `/`), ES, DE, FR, IT, RU, PT (`/es/`, `/de/`, …)
- **Themes:** Light, Dark, Device
- **Hosting:** GitHub Pages, deployed by `.github/workflows/deploy.yml` on every push to `main`

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run generate   # static site in .output/public
npx nuxi typecheck
```

The site is hosted on Cloudflare Workers (static assets, config in `wrangler.jsonc`) on https://stayerhub.dev.
Cloudflare builds and deploys every push to `main` with `npm run generate` + `npx wrangler deploy`.
Visitor stats come from Cloudflare Web Analytics (enabled in the Cloudflare dashboard).

## Where things live

| What | Where |
| --- | --- |
| Your info (name, email) | `app/data/profile.ts` |
| Skills, experience, projects (structure) | `app/data/*.ts` |
| All text, per language | `i18n/locales/*.json` |
| Design tokens, glass, guide lines, reveal | `app/assets/css/main.css` |
| Animated background (WebGL) and grain | `app/components/background/` |
| Header, theme/language switches, section indicator, footer | `app/components/layout/` |
| Page sections | `app/components/sections/` |
| Buttons, tags, editor windows, section shell | `app/components/ui/` |

Adding an experience entry or project: add it to `app/data/experience.ts` or `app/data/projects.ts`,
then add its text under `experience.items.<id>` or `projects.items.<id>` in every locale file.

## Deploying

In the GitHub repository settings, set **Pages → Source** to **GitHub Actions** once.
After that, every push to `main` builds and publishes the site.
