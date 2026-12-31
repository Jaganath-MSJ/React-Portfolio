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

No test runner and no lint script are configured.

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
│   ├── hooks/      # useTheme, useScrollSpy, useReveal, useInView, useCountUp, useToast, useClipboard
│   ├── icons/      # .svg files imported via vite-plugin-svgr (?react), barrel in index.ts
│   ├── lib/        # scrollToId (80px nav offset)
│   └── styles/     # tokens.css (design tokens, both themes) + base.css (reset, .shell, .btn, .card)
├── data/           # data.json (ALL portfolio content) + nav.ts (section list)
└── pages/          # Route-level: MainPage, NotFound (ProjectsPage lives in features/projects)
```

**Routing**: `/` (all sections stacked), `/projects` (full listing, reuses `ProjectsGrid`), `*` → NotFound. `<Layout>` wraps every route: ScrollProgress + Navigation + Outlet + Footer + Toast, all inside `UiProvider`.

**State**: `UiProvider` (src/app/providers/UiProvider.tsx) is the only context — theme, toast, clipboard. Access via `useUi()`. Everything else is local component state.

**Cross-route nav jumps**: Navigation scrolls directly when on `/`; from other routes it calls `navigate('/', { state: { scrollTo: id } })` and MainPage performs the scroll on mount.

## Design system

- All tokens live in `src/shared/styles/tokens.css` as CSS custom properties: colors (`--bg`, `--surface`, `--border`, `--muted`, `--text`, `--heading`, `--accent`), spacing (`--space-xs`…`--space-5xl`), radii, shadows/glows, transitions, layout (`--shell-max`, `--nav-h`). **Always use tokens, never hard-coded values.**
- **Theming**: dark is `:root` default; light theme overrides under `[data-theme="light"]` (set on `<html>` by `useTheme`, persisted to localStorage `portfolio-theme`, defaults to OS preference).
- Font: Space Grotesk (Google Fonts, loaded in index.html). Type scale: hero 72px/700, section h2 48px/700, card h3 24px/600, body 16px/400, labels 13px/500.
- Global utility classes from `base.css` usable in any component: `.shell` (1100px container), `.btn`/`.btn-primary`/`.btn-ghost`, `.icon-btn`, `.card`, `.card-interactive` (hover lift, only for cards that contain a link), `.reveal`.
- Component styles are CSS Modules (`*.module.css`) colocated with their component; compose with global classes (e.g. `className={`card ${styles.row}`}`).
- Breakpoints: 980 / 900 / 720 / 600 / 480 px.

## Key implementation details

- **data.json is the single source of truth** for all portfolio content. `timeline[]` merges work + education entries (`kind: "work" | "edu"`; `to: null` = current). Projects carry `cat`/`desc`/`tags` (`cat` drives the filter chips); `year`, `month` (e.g. `"Nov"`, shown only with `year`), `status`, `img`, `view`, `code` and `npm` are optional (`ProjectCard` hides missing links and shows a name tile when there is no image).
- `timeline.items[].points` (optional string array) is rendered as bullets under the role; `grade` (optional) as a line under the school.
- `stack.groups[]` holds the tools by type (`label` + `items[]`). `items[].invertOn` (`"dark"` | `"light"`) inverts a single-colour logo in the theme where it would be invisible.
- Scroll-spy uses IntersectionObserver (`useScrollSpy`), not scroll math; section jumps offset by 80px for the fixed nav (`scrollToId`).
- Contact form is mailto-only: on a valid submit it opens the visitor's mail client via `window.location.href = mailto:…` with a prefilled subject/body (`ContactForm.tsx`). The copyable contact cards in `Contact.tsx` cover visitors without a configured mail client.
- SVG icons: add the `.svg` file to `src/shared/icons/`, export it from `index.ts` with the `?react` suffix.
- `tsconfig.json` `paths` and the Vite alias both map `@` → `/src`; keep them in sync.
- SEO/OG/JSON-LD metadata lives in `index.html`.

**Deployment**: Netlify — `dist/` is the deploy artifact; `public/_redirects` provides the SPA fallback.
