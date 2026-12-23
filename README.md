# disturbo.me

**Disturbo's Corner** — a modular personal web hub and collection of interactive community tools, generators, and utilities hosted on GitHub Pages at [disturbo.me](https://disturbo.me).

## Sections & Tools

- **Global Hub (`/`, `/about`)** — Tactical HUD landing index with top-level `[INDEX]`, `[BLOG]` ([blog.disturbo.me](https://blog.disturbo.me), assets generated into `dist/blog/` — see [`docs/BLOGGER.md`](docs/BLOGGER.md)), and `[ABOUT]` navigation, desktop-only randomized spotlight of tools and blog posts, uniform section matrix, and social links.
- **VALORANT Toolkit (`/valorant/*`)**
  - **Email Generator (`/valorant/emails`)** — Create Fracture & Range in-game terminal emails with agent portraits, custom portrait uploads, and `700×350` PNG export.
  - **Dossier Generator (`/valorant/dossiers`)** — Generate Fade and Atlas agent dossier graphics with `700×350` PNG export.
  - **SoH Script Translator (`/valorant/soh-script`)** — Bidirectional Scions of Hourglass symbol translator with a virtual symbol keyboard (QWERTY/ABC layouts, 3-state Shift/Caps, speculative glyph toggle) and PNG export.
  - **Version Utils (`/valorant/versions`)** — Live manifest archive search, range-aware Unreal Engine / FModel version target resolver, and VALORANT AES key lookup.
- **Nintendo DS (`[NDS]`, Queued)** — Reserved section slot for flashcard history, firmware archiving, investigations, and lost media.
- **D&D Tools (Queued)** — Reserved section slot for upcoming tabletop generators and campaign utilities.

Legacy tool paths (`/emails`, `/dossiers`, `/soh-script`, `/versions`) redirect seamlessly to `/valorant/*`.

## Tech Stack

- **Runtime & Package Manager:** [Bun](https://bun.sh)
- **Framework & Language:** React 19 + TypeScript + Vite
- **Routing & Data:** TanStack Router (file-based, auto code-splitting) + TanStack Query
- **Styling & UI Primitives:** Tailwind CSS v4 + [Base UI](https://base-ui.com) (`@base-ui/react`) + `class-variance-authority` Tactical HUD kit (`docs/UI_SPEC.md`)
- **Linting & Formatting:** [Biome](https://biomejs.dev) (`biome.json`)
- **Testing:** `bun test` (unit/component suite with **100% line coverage** enforced at build time in `bunfig.toml`) + [Playwright](https://playwright.dev) (Desktop `1440×900` & Mobile `390×844` E2E UI suite)
- **Hosting:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`) with static per-route HTML shells and generated Blogger assets (`scripts/postbuild.ts`) for HTTP `200` deep links and accurate OpenGraph previews

## Local Development

Requires [Bun](https://bun.sh) (`>= 1.1`).

```bash
# Install dependencies
bun install

# Start Vite dev server with HMR
bun run dev

# Lint & format with Biome
bun run lint
bun run format

# Type-check only
bun run typecheck

# Full production build (Vite + Biome check + tsc + 100% unit coverage + route shells + dist/blog/*)
bun run build

# Redraw only the link preview pictures (dist/assets/og/, dist/blog/og/); part of bun run build
# Needs Chromium once: bunx playwright install chromium
bun run build:og

# Regenerate dist/blog/{blog_styles.css,blog_hud.js} standalone
bun run build:blog

# Preview production dist/ build locally
bun run preview

# Run unit + component tests with 100% line coverage check
bun test

# Run pure 1:1 unit tests or React component tests individually
bun run test:unit
bun run test:components

# Run headless Playwright E2E UI tests (Desktop & Mobile)
bun run test:e2e

# Run full verification gate (build + Biome + 100% coverage + E2E)
bun run test:all
```

## Project Layout

```text
├── .github/workflows/deploy.yml    # Automated Bun -> lint/build/coverage/E2E -> GitHub Pages deploy
├── AGENTS.md                       # Coding agent guidelines, invariants & doc-update triggers
├── biome.json                      # Biome linter & formatter configuration
├── bunfig.toml                     # Bun test preload & 100% line coverage threshold
├── playwright.config.ts            # Desktop (1440×900) & Mobile (390×844) E2E configuration
├── docs/
│   ├── BLOGGER.md                  # External blog.disturbo.me build integration & Blogger setup guide
│   ├── DESIGN.md                   # Full SPA architecture & per-page spec
│   └── UI_SPEC.md                  # Tactical HUD visual, layout & component kit spec
├── public/                         # CNAME, WOFF2 canvas fonts, portraits/templates/glyphs, icons
├── scripts/
│   ├── postbuild.ts                # Generates dist/<route>/index.html, dist/404.html & triggers dist/blog/*
│   ├── build-blog.ts               # Standalone CLI entrypoint for bun run build:blog
│   └── blog/                       # Build-time Blogger asset generator (buildBlogAssets.ts + contempo-overrides.css) + post feed readers (fetchBlogPosts.ts, blogCards.ts)
├── src/
│   ├── app/                        # Entry point, providers, design-system.css
│   ├── common/                     # Cross-section HUD UI kit, hooks & Canvas utilities
│   ├── generated/                  # Auto-generated code (TanStack Router routeTree.gen.ts)
│   ├── routes/                     # Thin TanStack Router file-based wrappers
│   └── sections/                   # Domain-isolated sections (hub/, valorant/, registry.ts)
└── tests/
    ├── helpers/                    # Shared router & canvas/media test mocks
    ├── unit/                       # 1:1 pure logic unit tests & repo/design-system invariants
    ├── components/                 # 1:1 React component, layout, page & routing tests
    └── e2e/                        # Playwright Desktop & Mobile UI specs
```

## License & Credits

- Source code is licensed under **GPL-3.0** — see [LICENSE](LICENSE).
- The `/valorant/*` section was created under Riot Games' _"Legal Jibber Jabber"_ policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project. See `/valorant/legal` for full asset credits.
