# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server on localhost:3000 (auto-opens browser)
npm run build      # tsc --noEmit + Vite production build → dist/
npm run typecheck  # TypeScript check only
npm run preview    # Serve the built dist/ locally
npm run server     # Clean dist/, build, then preview (Windows only — uses rmdir)
```

No test runner and no linter, by choice: the build is the check. It typechecks and validates `data.json`, and `.github/workflows/ci.yml` runs it on every pull request and on pushes to `main`.

## Architecture

**Stack**: React 19, TypeScript, Vite 8, React Router v7, CSS Modules. No CSS framework, no styled-components, no animation library — animations are plain CSS keyframes/transitions driven by IntersectionObserver hooks.

**Feature-based layout**:

```
src/
├── app/            # App (routes), Layout (shell composition), providers/UiProvider
├── features/       # One folder per site section: navigation, hero, about, projects,
│                   # stack, timeline, contact, footer
│                   # Each = Component.tsx + Component.module.css, colocated
├── shared/
│   ├── ui/         # SectionHead, Toast, ScrollProgress (cross-feature primitives)
│   ├── hooks/      # useTheme, useScrollSpy, useRouteScroll, useReveal, useInView, useCountUp, useToast, useClipboard
│   ├── icons/      # .svg files imported via vite-plugin-svgr (?react), barrel in index.ts
│   ├── lib/        # scrollToId (80px nav offset)
│   └── styles/     # tokens.css (design tokens, both themes) + base.css (reset, .shell, .btn, .card)
├── data/           # data.json (ALL portfolio content) + nav.ts (section list) +
│                   # schema.ts / checkContent.ts (build-time check of data.json)
└── pages/          # Route-level: MainPage, NotFound (ProjectsPage lives in features/projects)
```

**Routing**: `/` (all sections stacked), `/projects` (full listing, reuses `ProjectsGrid`), `*` → NotFound. `<Layout>` wraps every route: ScrollProgress + Navigation + Outlet + Footer + Toast, all inside `UiProvider`.

**State**: `UiProvider` (src/app/providers/UiProvider.tsx) is the only context — theme, toast, clipboard. Access via `useUi()`. Everything else is local component state.

**Scrolling between pages**: Navigation scrolls directly when on `/`; from other routes it calls `navigate('/', { state: { scrollTo: id } })`. `useRouteScroll` (called in Layout) does that scroll, opens `/#Section` links at their section, and starts any other new page at the top. Back and forward keep the browser's position.

## Design system

- All tokens live in `src/shared/styles/tokens.css` as CSS custom properties: colors (`--bg`, `--surface`, `--border`, `--muted`, `--text`, `--heading`, `--accent`, `--accent-text`, `--error`), spacing (`--space-xs`…`--space-5xl`), radii, shadows/glows, transitions, layout (`--shell-max`, `--nav-h`). **Always use tokens, never hard-coded values.**
- **Theming**: dark is `:root` default; light theme overrides under `[data-theme="light"]` (on `<html>`). The inline script in `index.html` picks the first theme before anything is drawn: the saved choice, else the OS preference. `useTheme` takes over from there and saves to localStorage `portfolio-theme` only when the visitor toggles.
- **Contrast**: text needs 4.5:1. Use `--accent` for fills and large headings, `--accent-text` for small accent text, and don't fade text with `opacity`.
- Font: Space Grotesk, self-hosted (`src/shared/fonts/`, declared in `styles/fonts.css`). Type scale: hero 72px/700, section h2 48px/700, card h3 24px/600, body 16px/400, labels 13px/500.
- Global utility classes from `base.css` usable in any component: `.shell` (1100px container), `.btn`/`.btn-primary`/`.btn-ghost`, `.icon-btn`, `.card`, `.card-interactive` (hover lift, only for cards that contain a link), `.reveal`.
- Component styles are CSS Modules (`*.module.css`) colocated with their component; compose with global classes (e.g. `className={`card ${styles.row}`}`).
- Breakpoints: 980 / 900 / 720 / 600 / 480 px.

## Key implementation details

- **data.json is the single source of truth** for all portfolio content. The build fails on a misspelled or missing item field, an unknown `cat`/`kind`, a broken link format or a missing asset file. New fields and categories go in `src/data/schema.ts` first. Asset paths start with `/assets/`. `timeline[]` merges work + education entries (`kind: "work" | "edu"`; `to: null` = current). Projects carry `cat`/`desc`/`tags` (`cat` drives the filter chips); `year`, `month` (e.g. `"Nov"`, shown only with `year`), `status`, `img`, `view`, `code` and `npm` are optional (`ProjectCard` hides missing links and shows a name tile when there is no image).
- `timeline.items[].points` (optional string array) is rendered as bullets under the role; `grade` (optional) as a line under the school.
- `stack.groups[]` holds the tools by type (`label` + `items[]`). `items[].invertOn` (`"dark"` | `"light"`) inverts a single-colour logo in the theme where it would be invisible.
- Scroll-spy uses IntersectionObserver (`useScrollSpy`), not scroll math, and highlights nothing over the hero; section jumps offset by 80px for the fixed nav (`scrollToId`).
- Contact form posts to Netlify Forms (`ContactForm.tsx`, `fetch('/')`). Netlify only knows the form from the hidden copy in `index.html`, so keep the field names the same in both. It needs form detection and an email notification switched on in the Netlify dashboard. Without form handling (dev server, preview, detection off) the post gets a 404; the form then keeps the text and offers a prefilled `mailto:` link.
- SVG icons: add the `.svg` file to `src/shared/icons/`, export it from `index.ts` with the `?react` suffix.
- The `@` → `src` alias is set once, in `tsconfig.json` `paths`; Vite reads it from there. Global styles are imported first in `main.tsx` so CSS Modules can override them.
- Page titles and descriptions live in `data.json` `pages`. `vite.plugins.ts` puts them into `index.html` (the `{{…}}` placeholders) and writes `projects.html` and `404.html` next to it; `usePageTitle` updates the tab on in-app navigation. JSON-LD stays in `index.html`. The share image (`public/assets/share/home.jpg`, 1200×630) is set there too; use a new file name when it changes, because LinkedIn and WhatsApp keep old previews.
- **Adding a page**: a route in `App.tsx`, an entry in `data.json` `pages`, an `emitFile` in `vite.plugins.ts`, a line in `public/_redirects` and one in `public/sitemap.xml`. Without them the address returns a 404.
- The build adds a Content-Security-Policy to each page that allows only this site's own files. A new outside script, font, image or API has to be added in `vite.plugins.ts` first (the dev server doesn't apply the policy).
- Images are WebP: project covers 1120×700, skill logos up to 96px. Replace the file under a new name when a change must show at once, since browsers keep these for a day.

**Deployment**: Netlify — `dist/` is the deploy artifact. `public/_headers` sets security headers and caching (built files go to `/static` and are cached for good), `public/_redirects` maps `/projects`, and unknown addresses get `404.html` with a 404 status.

Ideas and unfinished work are listed in `docs/BACKLOG.md` (not in git).
