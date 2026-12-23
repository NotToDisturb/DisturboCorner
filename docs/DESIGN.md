# DESIGN DOCUMENT: DISTURBO.ME SPA REWRITE

> [!IMPORTANT]
> This document locks in the architecture, routing strategy, visual system, and per-page specifications for rewriting `disturbo.me` from manual HTML/ES5 JavaScript into a modular, multi-section TypeScript SPA hosted on GitHub Pages.

---

## 1. Goals & Guiding Principles

1. **Multi-Section Extensibility:** Evolve `disturbo.me` from a single-topic VALORANT site into a modular personal hub capable of hosting distinct domain sections (`/valorant`, future `/dnd`, etc.) with isolated styling tokens, sub-navigation, and footers.
2. **True Client-Side SPA on GitHub Pages:** Instant client-side transitions, persistent state, lazy-loaded route bundles, and clean URLs with HTTP `200` responses and accurate OpenGraph/Discord embeds.
3. **Tactical HUD / Dark Terminal Consistency:** Strictly adhere to [UI_SPEC.md](./UI_SPEC.md) (`0px` border-radius, zero blur shadows, `1px` collapsed blueprint grids, `6px` corner reticles, `80ms linear` mechanical transitions, `tabular-nums`, and structural stability with zero layout shifting).
4. **Domain Isolation:** Keep VALORANT-specific legal disclaimers, assets, and tool code strictly scoped to `/valorant/*` while keeping the global hub clean and neutral.

---

## 2. Tech Stack & Tooling

| Layer                         | Choice                                                                      | Notes                                                                                                                                                                   |
| :---------------------------- | :-------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Runtime & Package Manager** | **Bun**                                                                     | Package management (`bun install`), scripts, `postbuild.ts`, and CI via `oven-sh/setup-bun`.                                                                            |
| **Build Tool / Dev Server**   | **Vite**                                                                    | Run via `bunx --bun vite` for fast HMR, asset hashing, and per-route code splitting.                                                                                    |
| **UI Framework**              | **React 19 + TypeScript**                                                   | Strict TypeScript across components, canvas helpers, and domain registries.                                                                                             |
| **Routing**                   | **TanStack Router**                                                         | File-based routing (`@tanstack/router-plugin`) via thin wrappers in `src/routes/` with auto-generated `src/generated/routeTree.gen.ts` and lazy route loading.          |
| **Server/Remote State**       | **TanStack Query**                                                          | Fetches and caches external GitHub JSON (`manifests.json`, `ue_versions.json`) across SPA transitions.                                                                  |
| **Styling & UI Primitives**   | **Tailwind CSS v4 + Base UI + CVA + `tailwind-merge`**                      | Headless `@base-ui/react` (`Dialog`, `Select`, etc.) wrapped in typed Tactical HUD kit (`src/common/components/ui/`) with `src/app/design-system.css`.                  |
| **Linting & Formatting**      | **Biome**                                                                   | Unified linter, import organizer, and formatter (`biome.json`) enforced in `bun run build` and CI.                                                                      |
| **Testing & Coverage**        | **Bun Test + Happy DOM + Testing Library + Playwright**                     | 1:1 unit tests (`tests/unit/`), React component/routing tests (`tests/components/`) with **100% line coverage** (`bunfig.toml`), and Desktop/Mobile E2E (`tests/e2e/`). |
| **Analytics & Ads**           | **Google Analytics (`G-P4P5HCX3GM`) & AdSense (`ca-pub-8952572710252215`)** | Loaded in `index.html`, with a TanStack Router navigation listener firing virtual `gtag('event', 'page_view', ...)` on SPA route changes.                               |
| **Hosting & CI/CD**           | **GitHub Pages + GitHub Actions**                                           | Automated lint, build, 100% coverage, and Playwright E2E gate before deploying to Pages (`.github/workflows/deploy.yml`).                                               |

---

## 3. GitHub Pages SPA Routing & Build Pipeline

GitHub Pages serves static files without server-side URL rewrites. To preserve clean URLs, HTTP `200` status codes, and per-route social embeds while running a pure SPA:

```mermaid
flowchart LR
    A["vite build"] --> B["dist/index.html + hashed JS/CSS chunks"]
    B --> C["bun run scripts/postbuild.ts"]
    M["src/sections/registry.ts (ROUTE_MANIFEST, GLOBAL_NAV_LINKS, SOCIAL_LINKS)"] --> C
    DS["src/app/design-system.css + scripts/blog/contempo-overrides.css"] --> C
    C --> D["dist/&lt;route&gt;/index.html (HTTP 200 + route meta)"]
    C --> E["dist/404.html (SPA fallback for unknown paths)"]
    C --> S["dist/sitemap.xml (real pages, no legacy redirects)"]
    C --> G["dist/blog/{blog_styles.css,blog_hud.js}"]
    D --> F["GitHub Pages Deploy"]
    E --> F
    G --> F
    S --> F
```

### Route Map & Legacy Preservation

Only the **4 legacy tool paths** are preserved; old `/legal` and `/backgrounds` routes are dropped.

| Route                  | Layout / Scope                    | Purpose                                                                             |
| :--------------------- | :-------------------------------- | :---------------------------------------------------------------------------------- |
| `/`                    | `HubLayout` (`--accent-sys`)      | Home Hub: Telemetry strip, desktop-only Spotlight, uniform 3-col Section Matrix.    |
| `/about`               | `HubLayout` (`--accent-sys`)      | Personal bio, handle/avatar, social links, repo GPL-3.0 reference.                  |
| `/valorant`            | `ValorantLayout` (`--accent-val`) | VALORANT toolkit overview (`4` live tools + `2` desktop `404`/`503` fillers).       |
| `/valorant/emails`     | `ValorantLayout` (`--accent-val`) | VALORANT Email Generator (`700x350` Canvas + PNG export).                           |
| `/valorant/dossiers`   | `ValorantLayout` (`--accent-val`) | VALORANT Dossier Generator (`Fade` & `Atlas` Canvas + PNG export).                  |
| `/valorant/soh-script` | `ValorantLayout` (`--accent-val`) | Scions of Hourglass Script Translator & 3-state Shift/Caps symbol keyboard.         |
| `/valorant/versions`   | `ValorantLayout` (`--accent-val`) | Manifest search, range-aware UE/FModel target resolver, and AES key lookup.         |
| `/valorant/legal`      | `ValorantLayout` (`--accent-val`) | Riot "Legal Jibber Jabber", asset credits, Backgrounds Drive link, GPL-3.0 notice.  |
| `/emails`              | Legacy Redirect                   | Instant redirect → `/valorant/emails` (gets static route shell for HTTP `200`).     |
| `/dossiers`            | Legacy Redirect                   | Instant redirect → `/valorant/dossiers` (gets static route shell for HTTP `200`).   |
| `/soh-script`          | Legacy Redirect                   | Instant redirect → `/valorant/soh-script` (gets static route shell for HTTP `200`). |
| `/versions`            | Legacy Redirect                   | Instant redirect → `/valorant/versions` (gets static route shell for HTTP `200`).   |
| `*` (fallback)         | `HubLayout` (`--accent-sys`)      | Global `404 // SECTOR_NOT_FOUND` with YouTube embed easter egg (`4xf4LgvtP0g`).     |

### Link Preview Pictures (`dist/assets/og/`)

- Each route shell sets `og:image` to a `1200×600` JPEG chosen by `ogImage` in `ROUTE_MANIFEST` (one per page; legacy redirects reuse their tool's; `404.html` uses `not-found`), with `twitter:card=summary_large_image` for a large preview.
- `scripts/og/cards.tsx` draws the cards from the parts in `scripts/og/cardKit.tsx` (`CardFrame`, `CardPanel`, `DataRows`, `Mono`, ...), a larger-scale sibling of the site's HUD kit; Emails and Dossiers show a zoomed crop drawn by the real canvas renderers. `bun run build:og`, the last step of `bun run build`, draws them through Vite and Playwright in a few seconds. They are never committed. A page card that fails stops the build, so a deploy never loses its previews.
- Blog post cards, for posts that ask for one, are drawn into `dist/blog/og/` by the same step; a failure there only warns. See [BLOGGER.md](./BLOGGER.md#6-link-preview-cards-for-blog-posts).

### External & Blogger Compatibility (`dist/blog/` & `public/`)

- `public/CNAME` → `disturbo.me`
- `scripts/blog/buildBlogAssets.ts` (run by `scripts/postbuild.ts` and `bun run build:blog`) generates `dist/blog/blog_styles.css` and `dist/blog/blog_hud.js` directly from `src/app/design-system.css`, `src/sections/registry.ts`, and `scripts/blog/contempo-overrides.css`. See [BLOGGER.md](./BLOGGER.md) for the one-time Blogger `<head>` setup and Contempo Dark constraints.
- `vite.config.ts` calls `scripts/blog/fetchBlogPosts.ts` to bake the newest posts into the bundle (`__BLOG_POSTS__`) for the Hub Spotlight. `deploy.yml` also runs daily at 05:17 UTC so new posts appear without a commit. See [BLOGGER.md](./BLOGGER.md#5-blog-posts-in-the-hub-spotlight).
- Preserve `public/assets/icons/*` for backwards compatibility with older external links.

---

## 4. Repository & Folder Architecture

Foundational directories live at `src/` root; each domain section is strictly isolated under `src/sections/`.

```text
disturbo.me/
├── .github/workflows/deploy.yml   # Bun -> build/lint/100% coverage -> Playwright E2E -> deploy-pages
├── AGENTS.md                      # Coding agent handbook, invariants & doc-update triggers
├── biome.json                     # Biome linter, import sorting & formatter rules
├── bunfig.toml                    # Bun test preload & 100% line coverage threshold
├── playwright.config.ts           # Desktop (1440x900) & Mobile (390x844) E2E config
├── docs/
│   ├── BLOGGER.md                 # External blog.disturbo.me build integration & Blogger setup guide
│   ├── DESIGN.md                  # SPA architecture, routing & per-page specifications
│   └── UI_SPEC.md                 # Tactical HUD visual, layout & component kit specification
├── public/
│   ├── CNAME                      # disturbo.me
│   ├── fonts/                     # DINNext .woff2 files (used exclusively by VALORANT canvases)
│   └── assets/
│       ├── icons/                 # Favicon + preserved social icons
│       ├── disturbo.png           # Avatar for /about
│       ├── templates/             # Email & Dossier PNG templates
│       ├── portraits/             # Email & Dossier agent PNG portraits
│       └── soh-script/            # Hollow, solid, speculative, space, unk PNG glyphs
├── scripts/
│   ├── postbuild.ts               # Generates dist/<route>/index.html, dist/404.html, and triggers dist/blog/*
│   ├── buildSitemap.ts            # dist/sitemap.xml from ROUTE_MANIFEST (public/robots.txt points to it)
│   ├── og/                        # cards.tsx + render.ts -> dist/assets/og/ + dist/blog/og/ (every build)
│   ├── build-blog.ts              # Standalone CLI entrypoint for bun run build:blog
│   └── blog/                      # Build-time Blogger asset generator (buildBlogAssets.ts + contempo-overrides.css) + post feed readers (fetchBlogPosts.ts, blogCards.ts)
├── src/
│   ├── app/
│   │   ├── main.tsx               # App bootstrap (mountApp / bootstrapApp)
│   │   ├── providers.tsx          # QueryClientProvider, RouterProvider, GA pageview hook
│   │   └── design-system.css      # CSS tokens, Tailwind v4 @theme utilities, blueprint grid, reticles, hatch, fonts
│   ├── common/                    # Shared across 2+ sections ONLY
│   │   ├── components/
│   │   │   ├── ui/                # Base UI + CVA kit (HudButton, HudPanel, HudSelect, HudField, HudSegmentedControl, HudToggle, HudCopyButton, HudPageHeader)
│   │   │   ├── TopBar.tsx         # 48px bar, desktop sub-nav & Base UI Dialog mobile drawer
│   │   │   ├── FillerCell.tsx     # 404/503 desktop alignment fillers
│   │   │   └── Icons.tsx          # Sharp 1.5px mitered SVG icons
│   │   ├── hooks/                 # useCopyToClipboard, useFontsReady
│   │   └── utils/                 # cn.ts (tailwind-merge), canvas.ts (image cache, multiline wrap, PNG export), path.ts (trailing-slash normalization)
│   ├── generated/                 # Auto-generated code (never edit manually)
│   │   └── routeTree.gen.ts       # Generated by @tanstack/router-plugin
│   ├── routes/                    # Thin TanStack Router file-based wrappers (~10-15 lines each)
│   │   ├── __root.tsx             # Root shell + NotFound handler
│   │   ├── index.tsx              # -> Hub Home
│   │   ├── about.tsx              # -> Hub About
│   │   ├── emails.tsx             # Redirect -> /valorant/emails
│   │   ├── dossiers.tsx           # Redirect -> /valorant/dossiers
│   │   ├── soh-script.tsx         # Redirect -> /valorant/soh-script
│   │   ├── versions.tsx           # Redirect -> /valorant/versions
│   │   └── valorant/
│   │       ├── route.tsx          # Mounts ValorantLayout
│   │       ├── index.tsx          # -> ValorantOverviewPage
│   │       ├── emails.tsx         # -> EmailGeneratorPage (auto code-split)
│   │       ├── dossiers.tsx       # -> DossierGeneratorPage (auto code-split)
│   │       ├── soh-script.tsx     # -> SoHScriptPage (auto code-split)
│   │       ├── versions.tsx       # -> VersionUtilsPage (auto code-split)
│   │       └── legal.tsx          # -> ValorantLegalPage
│   └── sections/
│       ├── registry.ts            # Single source of truth: sections, spotlight tool pool, ROUTE_MANIFEST
│       ├── hub/
│       │   ├── layout/HubLayout.tsx
│       │   ├── data/spotlightPool.ts # Live tools + blog posts baked in at build time
│       │   ├── utils/spotlight.ts # Pure Spotlight pair selector
│       │   └── pages/             # HomePage, AboutPage, NotFoundPage
│       └── valorant/
│           ├── layout/ValorantLayout.tsx   # Sub-nav bar, mobile drawer integration, Riot Legal footer
│           ├── data/valorantData.ts        # Typed portraits, templates, SoH symbol maps, constants
│           ├── components/        # PortraitSelect, ShareLinkButton
│           ├── hooks/useShareHash.ts   # Share link hash stashed in history.state by index.html
│           ├── utils/             # versionResolver.ts (range-aware partial query matching), shareLink.ts (share link build/parse)
│           ├── pages/             # ValorantOverviewPage, ValorantLegalPage
│           └── tools/
│               ├── emails/        # EmailGeneratorPage.tsx, renderEmailCanvas.ts
│               ├── dossiers/      # DossierGeneratorPage.tsx, renderDossierCanvas.ts
│               ├── soh-script/    # SoHScriptPage.tsx, renderSoHCanvas.ts
│               └── versions/      # VersionUtilsPage.tsx
└── tests/
    ├── setup.ts                   # Happy DOM + RTL cleanup preload
    ├── helpers/                   # Shared test helpers (renderWithRouter, canvasMocks)
    ├── unit/                      # 1:1 self-contained unit tests per pure logic .ts file + repo invariants
    ├── components/                # 1:1 React component, layout & page tests (common/, hub/, valorant/, app/)
    └── e2e/                       # Playwright Desktop (1440x900) & Mobile (390x844) UI specs
```

### Module Promotion Rule

1. **Tool-local first:** Keep components, hooks, and canvas renderers inside `src/sections/<domain>/tools/<tool>/`.
2. **Section-shared second:** Lift to `src/sections/<domain>/components|hooks|utils/` once 2+ tools in that section reuse it (e.g., `PortraitSelect` shared by Emails & Dossiers).
3. **Global `src/common/` last:** Promote only when 2+ sections genuinely need it (e.g., `BlueprintGrid`, `FillerCell`, generic `canvas/` helpers).

---

## 5. Design System & Navigation Chrome

All pages strictly enforce [UI_SPEC.md](./UI_SPEC.md):

- **Surfaces & Borders:** `--bg-canvas: #0A0B0E`, `--bg-surface: #12141A`, `--bg-elevated: #1A1D26`, `--border-hairline: #262A36`, `--border-active: #525B75`.
- **Accents:** `--accent-val: #FF4655` (VALORANT), `--accent-dnd: #E5A93B` (D&D), `--accent-nds: #34D399` (Nintendo DS), `--accent-sys: #38BDF8` (Hub/System). Used strictly for `[DOMAIN]` tags, `2px` top/left bars, and active states—never full-surface color washes.
- **Geometry & Motion:** Global `border-radius: 0px`, zero blur shadows, `80ms linear` mechanical hover/active snaps, `6px` corner reticles on major containers, sharp `1.5px` mitered SVG icons.
- **Typography:** Display (`Space Grotesk` / `Barlow Condensed`), Monospace HUD (`JetBrains Mono` / `IBM Plex Mono`) with `tabular-nums` on all counters, dates, versions, and manifests. `DINNext` `.woff2` is loaded strictly for VALORANT in-game `<canvas>` rendering.
- **Top Telemetry Bar (`48px`) & Responsive Nav:**
  - Desktop (`>= md`): Left brand/breadcrumb (`DISTURBO.ME // TOOL_INDEX` + `/ [VALORANT]` when inside VALORANT) and right stable global links (`[INDEX]`, `[BLOG]` → `https://blog.disturbo.me`, `[ABOUT]`). Domain sections mount a compact sub-nav bar directly beneath.
  - Mobile (`< md`): Global links and active section sub-nav collapse into a single discrete `48×48px` `[≡]` / `[✕]` toggle on the right edge of the top bar, opening a sharp `1px`-bordered vertical drawer (no horizontal scrolling nav strips).
- **Section-Owned Footers:** Hub pages display a clean neutral footer (`DISTURBO.ME // HUB`). Riot Games' _"Legal Jibber Jabber"_ disclaimer appears **exclusively** in `ValorantLayout`'s footer across `/valorant/*`.

---

## 6. Per-Page Functional Specifications

### 6.1 Global Hub (`/`, `/about`, `404`)

- **Home Hub (`/`):**
  - **Identity / Telemetry Strip:** 2-cell blueprint header (`col-span-8` title/tagline + `col-span-4` live section count, live tool count, online status, direct GitHub source repo link, and social links `TW`, `YT`, `X`, `GH`).
  - **Desktop-Only Spotlight (`>= md`):** 2-slot randomized cross-section module strip above the Section Matrix with a `[REROLL]` button; draws strictly from **live internal tools** plus the newest `blog.disturbo.me` posts (up to 4, same-tab `[BLOG]` cards), never queued stubs or other external links; hidden on mobile (`< md`).
  - **Section Matrix (`3` cols desktop / `1` col mobile):** Equal-footprint cards powered by `src/sections/registry.ts`:
    1. `[VALORANT]` (`#FF4655`, `04 TOOLS`) → navigates to `/valorant`.
    2. `[NDS]` (`#34D399`, `QUEUED`) → **locked / non-interactive card** for Nintendo DS flashcard history, firmware archiving, investigations, and lost media.
    3. `[D&D]` (`#E5A93B`, `QUEUED`) → **locked / non-interactive card** (visually dimmed cursor/affordance, aligned in the matrix, no active route yet until the first D&D tool ships).
    4. `[BLOG]` (`#38BDF8`, `LIVE`) → navigates in the same tab to `https://blog.disturbo.me` (mirroring the global `[BLOG]` TopBar tab for hub discoverability).
  - Whenever section count produces an uneven 3-column desktop row (e.g., `4` sections), `getFillerVariants(count, 3)` automatically pads the remainder with non-interactive `404 // SECTOR_NOT_FOUND` and `503 // SERVICE_UNAVAILABLE` filler cells (omitted on mobile).
  - **AI Disclaimer Strip:** Compact `[NOTE // AI_ASSISTED_BUILD]` blueprint panel at the bottom of the Hub page disclosing AI-assisted code/UI development with a human in the loop, linking directly to `/about#ai-stance`.

- **About (`/about`):**
  - Uses `HubLayout` (`[ABOUT]` active).
  - Collapsed `1px` blueprint grid:
    - Top row (`8/4` split desktop): Personal intro + avatar/identity cell (`disturbo.png`, handle, and external links to X/Twitter, Twitch, YouTube, GitHub).
    - Middle cells: _Who I Am_ (updated beyond just VALORANT), _What Disturbo's Corner Is_, _Contact & Suggestions_, and a clean reference to the site's GPL-3.0 GitHub repo.
    - Bottom cell (`#ai-stance`): `[04 // AI_STANCE]` panel detailing Disturbo's stance on AI tooling and human-in-the-loop design.

- **Global 404 (`NotFoundPage`):**
  - `404 // SECTOR_NOT_FOUND` blueprint panel with `[RETURN_TO_INDEX]`.
  - Preserves the classic YouTube easter egg (`https://www.youtube.com/embed/4xf4LgvtP0g`) inside a sharp `1px`-bordered `16:9` container (with a lightweight click-to-load HUD preview or standard responsive `<iframe>` embed).

### 6.2 VALORANT Section (`/valorant/*`)

- **Section Overview (`/valorant`):**
  - Section header (`[VALORANT // SECTION_01]`, `04 ACTIVE`) + 3-col blueprint grid (`Email Generator`, `Dossier Generator`, `SoH Script Translator`, `Version Utils`, plus `2` aligned `404`/`503` fillers on desktop).

- **Email Generator (`/valorant/emails`) & Dossier Generator (`/valorant/dossiers`):**
  - 2-col split workbench inside a collapsed `1px` grid (Parameters left, Live Preview right on desktop; **Live Preview stacked above Parameters on mobile `< md`**).
  - **Real Canvas Rendering:** Draws the actual PNG templates (`VALORANT`, `K-CORP`, `K-IND` for Emails; `FADE`, `ATLAS` for Dossiers) and agent portraits onto a `700×350` `<canvas>` rendered 1:1 at `700×350` CSS pixels on desktop (`max-w-full h-auto` on narrow screens) to avoid downscale artifacts, gated on `document.fonts.ready` so `DINNext` renders cleanly on first paint.
  - **Controls:** Flat `1px` segmented toggle (`HudSegmentedControl`) for templates; grouped Base UI `0px` dropdown (`HudSelect` inside `PortraitSelect`, driven directly from typed TypeScript data—no manual HTML/JSON syncing). Selecting `Custom...` reveals `[SELECT_FILE]` / `[CHANGE_FILE]` inline directly beside the dropdown. For `ATLAS` dossiers, the portrait control dims/indicates no portrait slot without layout jumping.
  - **Share Links:** `[COPY_LINK]` copies a URL holding every non-default field in its hash (`utils/shareLink.ts`); opening it fills the tool in, with bad or oversized values falling back safely. Uploaded portraits are shared as `No portrait`. Browsers never send the hash to our host, but Google scripts read the full URL, so an inline script in `index.html` moves it into `history.state.shareHash` before they load (refresh and Back still restore it). Keep that script above every third-party tag, and add new shareable routes to its path check.
  - **Export:** Native `canvas.toBlob()` + temporary `<a download>` (drops vendored `FileSaver.js`).

- **SoH Script Translator (`/valorant/soh-script`):**
  - **Row 1 (Input + Immediate Actions):** Text input (`maxlength="50"`, tabular char counter) paired inline with `[CLEAR]` and `[EXPORT_PNG]` on its right (disabled in place when empty).
  - **Row 2 (Live Render Canvas):** Clean, uncluttered `<canvas>` directly below the input rendering hollow/solid SoH PNG glyphs at 1:1 (`40px` height) and preloaded in parallel with `Promise.all`.
  - **Row 3 (Keyboard + Docked Options):**
    - Centered virtual symbol keyboard aligned to the render canvas. Speculative glyphs (`*`) remain **visible in place (disabled/dimmed when OFF)** so keys never shift.
    - Bottom keyboard row integrates a **3-state Shift/Caps key** (`lower` → one-shot `SHIFT` that auto-resets after one keypress → locked `CAPS`) to the left of `[ SPACE ]`, and `[DEL]` to the right.
    - Docked `[KEYBOARD_OPTS]` column beside the keyboard: `LAYOUT` (`QWRT` default on left / `ABC` on right) at top; `SPECULATIVE` (`INCLUDE_*` ON/OFF) at bottom directly above its explanatory hint.

- **Version Utils (`/valorant/versions`):**
  - Data fetched via TanStack Query from `NotToDisturb/VersionArchive` (`manifests.json`) and `NotToDisturb/VersionUtils` (`ue_versions.json`) with loading/error HUD states and in-memory caching.
  - Query input + `[RELEASE: ON/OFF]` and `[PBE: ON/OFF]` toggles.
  - **Manifests panel:** Clickable monospace rows with branch badge, version (`tabular-nums`), per-item click-to-copy, and `[COPY_ALL]`.
  - **Engine // FModel Target panel:** Range-aware matching for partial queries (e.g., `"6"` displays all matching UE/FModel spans intersecting `6.00–6.99`), always rendered using the same stacked-row card structure (single or multi-match, no span-count badge), with an external `FMODEL ↗` button linking to `https://github.com/NotToDisturb/FModel`.
  - **AES Key panel:** Read-only monospace `VALORANT_AES_KEY` with inline `[COPY]`.

- **VALORANT Legal (`/valorant/legal`):**
  - Riot Games _"Legal Jibber Jabber"_ notice + Asset Credits (Grafit Studio, ENVAR Studio, plus a direct external link to the Backgrounds Google Drive archive: `https://drive.google.com/drive/folders/1vbJTIdm4xIvczhY_cAHFTQpb4RfpKEfC?usp=sharing`).
  - Monospace GPL-3.0 license block linking to `https://github.com/NotToDisturb/DisturboCorner`.

---

## 7. Asset & Code Cleanup Plan

| Item                                                                                                                                | Action                                                                   | Impact                                                   |
| :---------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------- | :------------------------------------------------------- |
| `fonts/*.ttf` (8 files, ~1.1 MB)                                                                                                    | Convert to `.woff2`                                                      | ~50–65% smaller font payload for Email/Dossier canvases. |
| `assets/soh_script_preview.png` (5.6 MB), `assets/versions_preview.png` (4.1 MB), `assets/blog_preview.png`, `assets/backgrounds/*` | Remove unused legacy preview/background images                           | ~11+ MB shaved from deployed site.                       |
| `TX_Oran_Portrait.png` (1.0 MB), `TX_Ruben_Portrait.png` (1.1 MB)                                                                   | Downscale/optimize PNGs to match portrait dimensions                     | Faster portrait loading in Email Generator.              |
| `scripts/FileSaver.js`, `scripts/ModuleLoader.js`, `config.json`                                                                    | Replace with native `toBlob()`, React layouts, and typed TS data modules | Zero legacy ES5 globals or XHR boilerplate.              |

---

## 8. Quality Gates & Verification

Every build (`bun run build`) and CI run (`.github/workflows/deploy.yml`) enforces:

1. **Production Bundle & Codegen:** `vite build` generates `src/generated/routeTree.gen.ts` and code-split `dist/` chunks.
2. **Biome Lint & Format:** `bunx biome check .` enforces zero lint errors/warnings and consistent formatting.
3. **Strict TypeScript:** `tsc --noEmit` verifies types across `src/`, `scripts/`, and `tests/`.
4. **100% Line Coverage:** `bun test tests/unit tests/components` enforces `coverageThreshold = { lines = 1.0 }` (`bunfig.toml`) across all non-generated files in `src/`, plus `public/` asset/Blogger integrity and static design-system lint.
5. **Static Route Shells:** `bun run scripts/postbuild.ts` emits `dist/<route>/index.html` for all `ROUTE_MANIFEST` entries + `dist/404.html` + `dist/sitemap.xml`.
6. **Playwright E2E (`bun run test:e2e`):** Verifies Desktop (`1440×900`) and Mobile (`390×844`) layouts, computed `borderRadius === '0px'`, zero horizontal overflow, 1:1 `700×350` canvases, mobile preview-first stacking, Base UI `Dialog`/`Select` keyboard flows, legacy redirects, Riot footer scoping, and zero console/asset errors.

### Branch & PR Hygiene

- **Delete Branches on Merge:** Delete feature/fix branches (both remote and local) as soon as their PR is merged into `main` so the repository stays free of stale branches.
