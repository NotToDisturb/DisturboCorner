# AGENTS.md — Coding Agent Guide for `disturbo.me`

This repository hosts **disturbo.me**, a multi-section TypeScript SPA (Bun + Vite + React 19 + TanStack Router/Query + Base UI + Tailwind CSS v4) deployed to GitHub Pages.

## 1. Required Reading Before Making Changes

1. **UI Specification (STRICT):** Read `docs/UI_SPEC.md` before editing or adding any UI. Every constraint there is mandatory—especially `border-radius: 0px`, zero blur shadows, `80ms linear` mechanical transitions, `1px` collapsed blueprint grids, `tabular-nums`, structural stability (dim/disable in place instead of layout shifting), reusing existing components from Section 6, and using Tailwind v4 `@theme` semantic classes (`bg-surface`, `border-hairline`, `text-ink`, `text-accent`, etc.) + `cva(...)` variants instead of arbitrary CSS-variable utility classes or long inline `className` chains.
2. **Architecture Reference:** See `docs/DESIGN.md` for full routing, SPA postbuild, and per-page specifications.
3. **External Blog Reference:** See `docs/BLOGGER.md` before changing `scripts/blog/*`, `GLOBAL_NAV_LINKS`, `SOCIAL_LINKS`, or core color/font tokens in `src/app/design-system.css` that feed `blog.disturbo.me`.

## 2. Repository Structure & Ownership Rules

```text
scripts/
├── postbuild.ts    # Generates dist/<route>/index.html, dist/404.html, and triggers dist/blog/* generation
├── buildSitemap.ts # dist/sitemap.xml from ROUTE_MANIFEST (entries with legacyRedirect are skipped)
├── build-blog.ts   # Standalone CLI entrypoint for bun run build:blog
├── og/             # Link preview pictures: cards.tsx + cardKit.tsx drawn into dist/ by every build
└── blog/           # Build-time Blogger asset generator (buildBlogAssets.ts + contempo-overrides.css) + post feed readers (fetchBlogPosts.ts, blogCards.ts)
src/
├── app/            # main.tsx, providers.tsx (QueryClient, Router, GA pageviews), design-system.css
├── common/         # Shared across 2+ sections ONLY (components/ui/ Base UI + CVA kit, hooks/, utils/)
├── generated/      # AUTO-GENERATED code (routeTree.gen.ts by @tanstack/router-plugin) — never edit manually
├── routes/         # Thin TanStack Router file-based wrappers (~10-15 lines each)
└── sections/
    ├── registry.ts # Single source of truth: SITE_URL, GLOBAL_NAV_LINKS, SOCIAL_LINKS, SECTIONS, SPOTLIGHT_TOOLS, ROUTE_MANIFEST
    ├── hub/        # Global Hub (HubLayout, utils/, HomePage, AboutPage, NotFoundPage)
    └── valorant/   # Isolated VALORANT section (ValorantLayout, data/, components/, utils/, tools/, pages/)
```

### Module Promotion Rule

1. Start code inside the specific **tool** (`src/sections/<domain>/tools/<tool>/`).
2. Lift to the **section** (`src/sections/<domain>/components|hooks|utils/`) once 2+ tools in that domain share it.
3. Promote to **`src/common/`** only when 2+ sections genuinely need it.

### Hard Invariants (Do Not Break)

- **Blogger Compatibility (`blog.disturbo.me`):** Do not remove or rename `public/CNAME`, `public/assets/icons/*`, or the generated output paths `dist/blog/{blog_styles.css,blog_hud.js}` produced by `scripts/blog/buildBlogAssets.ts` during `scripts/postbuild.ts`. Keep all Contempo CSS overrides scoped with `body:not(#layout)` and keep `blog_hud.js` idempotent and guarded against Blogger's Layout editor (`document.body.id === 'layout'`) (see `docs/BLOGGER.md`).
- **Section-Scoped Legal & Footers:** Riot Games' _"Legal Jibber Jabber"_ disclaimer and `/valorant/legal` belong strictly inside `ValorantLayout` (`/valorant/*`). Never leak Riot disclaimers into `HubLayout` or other game sections.
- **Legacy Tool Redirects:** Preserve the 4 legacy tool redirects (`/emails`, `/dossiers`, `/soh-script`, `/versions`) and their `ROUTE_MANIFEST` entries so existing external links keep returning HTTP `200` and redirecting to `/valorant/*`.
- **Spotlight Hygiene:** `SPOTLIGHT_TOOLS` in `src/sections/registry.ts` must only contain live internal tools (never queued stubs or external links). The one addition to the rendered pool is our own `blog.disturbo.me` posts, appended at build time by `src/sections/hub/data/spotlightPool.ts` (see `docs/BLOGGER.md`).
- **1:1 Generator Canvases:** Keep generator `<canvas>` previews rendered at exact 1:1 CSS pixel dimensions matching their export resolution on desktop (scaling down via `max-w-full h-auto` only on narrow viewports).

## 3. Common Change Recipes

### Adding a New Tool to an Existing Section (e.g., VALORANT)

1. Implement the tool under `src/sections/<domain>/tools/<tool-name>/`.
2. Add a thin route file in `src/routes/<domain>/<tool-name>.tsx` importing the page component.
3. Add the tool card to the section's overview data (e.g., `VALORANT_TOOLS` in `src/sections/valorant/data/valorantData.ts`) and add a nav link in the section layout (`ValorantLayout.tsx`).
4. Register the tool in `SPOTLIGHT_TOOLS` and add its metadata entry to `ROUTE_MANIFEST` in `src/sections/registry.ts` (this automatically creates its GitHub Pages `dist/<route>/index.html` shell and document `<title>`). Give it its own link preview picture: add a card in `scripts/og/cards.tsx`, add its id to `OG_IMAGES`, and set `ogImage` on the manifest entry; `bun run build` draws it.
5. Note: Uneven 3-column desktop rows automatically receive aligned `404`/`503` filler cells via `getFillerVariants(items.length, 3)` + `<FillerCell />`.

### Adding / Activating a New Domain Section (e.g., D&D)

1. Ensure the section's `--accent-<domain>` CSS token and `.theme-<domain>` scoping class exist in `src/app/design-system.css`.
2. Create `src/sections/<domain>/layout/<Domain>Layout.tsx` using `<TopBar accentClass="theme-<domain>" sectionTag="[DOMAIN]" sectionLabel="..." subNavItems={...} />`, applying `theme-<domain>` on the root wrapper, and owning its own section footer.
3. Add `src/routes/<domain>/route.tsx` (mounting `<Domain>Layout` + `<Outlet />`) and `src/routes/<domain>/index.tsx`.
4. Update `SECTIONS` and `ROUTE_MANIFEST` in `src/sections/registry.ts` (change `status` from `'queued'` to `'live'`).

### Adding VALORANT Portraits, Templates, or SoH Glyphs

1. Drop optimized PNGs into the matching folder under `public/assets/` (keep portraits reasonably sized, e.g., `<= 256px`).
2. Add the entry in `src/sections/valorant/data/valorantData.ts` — both dropdown UIs and canvas renderers read directly from this single typed source.

### Updating the External Blog Theme, TopBar, or Social Links (`blog.disturbo.me`)

1. **CSS / Design Tokens:** Edit `src/app/design-system.css` (shared tokens/fonts) or `scripts/blog/contempo-overrides.css` (Contempo Dark rules). When changing a font family or weight, update both the Google Fonts link in `index.html` and `BLOG_FONTS_URL` in `scripts/blog/buildBlogAssets.ts`.
2. **Global TopBar or Sidebar Links:** Edit `GLOBAL_NAV_LINKS` / `SITE_BRAND_*` or `SOCIAL_LINKS` in `src/sections/registry.ts` (or runtime templates in `scripts/blog/buildBlogAssets.ts`).
3. **Zero-Touch Deploy:** `bun run build` regenerates `dist/blog/{blog_styles.css,blog_hud.js}` and publishes both to `https://disturbo.me/blog/*` on merge to `main` — no Blogger Admin edit is required once the one-time `<head>` loader from `docs/BLOGGER.md` is installed.
4. **Keep Blog Tests Passing:** Update `tests/unit/buildBlogAssets.test.ts` if runtime DOM behavior, output structure, or required tokens change.

## 4. Build, Lint, Coverage & Verification Workflow

Always use **Bun** (`bun install`, `bun run ...`) rather than `npm`/`yarn`.

```bash
# Full automated gate: build + Biome lint/format + tsc + 100% line coverage + postbuild + Playwright E2E
bun run test:all

# Individual commands
bun run lint            # Biome linter, import sorting & formatter check (biome.json)
bun run format          # Auto-format and apply safe Biome fixes
bun test                # Full unit + component suite with 100% line coverage enforced (bunfig.toml)
bun run test:unit       # Self-contained 1:1 unit tests per pure logic .ts file (tests/unit/)
bun run test:components # 1:1 React component, layout, page & routing tests (tests/components/)
bun run build           # Vite build + Biome check + tsc --noEmit + 100% coverage + route shells + dist/blog/*
bun run build:og        # Redraw link preview pictures into dist/ (last step of bun run build; needs Playwright Chromium)
bun run build:blog      # Regenerate dist/blog/{blog_styles.css,blog_hud.js} standalone
bun run test:e2e        # Headless Playwright UI suite across Desktop (1440×900) and Mobile (390×844)
```

Before finishing any change, verify all of the following:

1. **Automated Test Gate (`bun run test:all`):** Prefer `bun run test:all` over manual browser inspection to save time and tokens. It enforces:
   - **Biome Lint & Format (`biome.json`):** Zero lint warnings/errors and consistent 2-space single-quote formatting.
   - **100% Line Coverage (`bunfig.toml`):** Enforced at build time (`coverageThreshold = { lines = 1.0 }`) across all non-generated files in `src/` (only `src/generated/**` is excluded), split 1:1 into pure logic unit tests (`tests/unit/<module>.test.ts`) and React component/page tests (`tests/components/<domain>/<Component>.test.tsx`) with shared helpers in `tests/helpers/`, plus `public/` asset/Blogger generator integrity and static design-system lint (zero `rounded-*`, blur `box-shadow`, or `border-radius > 0` across `src/` and `scripts/blog/contempo-overrides.css`).
   - **Production Build, Route Shells & Blog Assets:** Strict `tsc --noEmit` and `dist/<route>/index.html` + `dist/404.html` + `dist/CNAME` + `dist/blog/{blog_styles.css,blog_hud.js}` generation.
   - **Playwright E2E (`tests/e2e/`):** Desktop (`1440×900`) and Mobile (`390×844`) checks covering zero horizontal overflow, computed `borderRadius === '0px'`, desktop-only Spotlight & fillers, 1:1 `700×350` canvases, mobile preview-above-parameters stacking, Base UI `Dialog` drawer & `Select` keyboard flows, legacy redirects, Riot footer scoping, `/blog/*` asset publication, and zero console/asset errors.
2. **Keep Tests 1:1 & Coverage at 100%:** Every pure logic `.ts` file gets its own dedicated unit test in `tests/unit/<module>.test.ts`; every React component/layout/page gets its own dedicated test in `tests/components/<domain>/<Component>.test.tsx` (maintaining 100% line coverage); and user-facing flows get E2E assertions in `tests/e2e/`.
3. **Visual `/browser` Inspection (New Layouts Only):** Reserve interactive `/browser` checks for brand-new visual designs or layout prototypes not yet covered by Playwright.
4. **Branch Cleanup on Merge:** Delete feature/fix branches (remote and local) as PRs are merged into `main`.

## 5. Documentation Maintenance

Whenever a change alters architecture, UI primitives, user-facing features, or developer workflows, check whether any of the docs below need updating before wrapping up (and keep them in sync in the same change):

| Document              | Update when you…                                                                                                                                                                                                                                                                         |
| :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`docs/UI_SPEC.md`** | Add or modify reusable components in `src/common/components/ui/` or `src/common/components/`, add/change shared hooks or helpers in `src/common/`, introduce new CSS tokens or utility classes in `src/app/design-system.css`, or change layout/responsive/interaction conventions.      |
| **`docs/DESIGN.md`**  | Add, rename, or remove routes or legacy redirects; add or significantly change a section or tool's functional specification; alter the folder architecture (`src/`, `scripts/`, `tests/`); change the GitHub Pages `postbuild.ts` pipeline; or add/replace core tech-stack dependencies. |
| **`docs/BLOGGER.md`** | Change `scripts/blog/*` asset generation, Blogger Contempo Dark CSS overrides, `blog_hud.js` runtime mounting, global nav tabs (`GLOBAL_NAV_LINKS`), sidebar `SOCIAL_LINKS`, or the one-time Blogger `<head>` loader.                                                                    |
| **`README.md`**       | Add or activate a new domain section or user-facing tool, add/change `package.json` scripts or local setup requirements, change the tech stack, or change top-level repository directories.                                                                                              |
| **`AGENTS.md`**       | Add or relax hard invariants, introduce new recurring change recipes/conventions, change linting/coverage/testing/CI gates, or add new documentation files.                                                                                                                              |
