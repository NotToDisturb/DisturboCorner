# UI SPECIFICATION: DISTURBO.ME (TACTICAL HUD / DARK TERMINAL)

## 1. Core Philosophy

- **Aesthetic:** Precision tactical HUD meets modular hardware workbench. Zero consumer softness.
- **Density & Speed:** Built for zero-hesitation utility. Information is organized into strict, collapsed `1px` blueprint grids rather than floating cards.
- **Dark-Mode First:** High-contrast typography on deep obsidian surfaces with restrained, domain-specific accent colors.
- **Expandability Over Visual Candy:** Visual flair or asymmetric hero layouts must never come at the cost of discoverability or expandability. New sections and tools must slot into uniform, predictable grid patterns without requiring bespoke layout exceptions.
- **Structural Stability (No Layout Shifting):** Prefer dimming/disabling controls in place over hiding or unmounting them, and use one consistent item structure for single and multi-item outputs so spatial geometry never jumps as state changes.

## 2. Hard Geometry & Motion Constraints (STRICT)

- **Zero Border Radius:** `border-radius: 0px` MUST be enforced globally on all containers, buttons, inputs, modals, badges, and thumbnails. Never use `rounded-*` classes or pill shapes.
- **No Blur Shadows:** Never use soft drop shadows (`box-shadow` with blur). Establish depth strictly through surface contrast and `1px solid` borders.
- **Mechanical Transitions:** Hover and active states must snap immediately (`transition: none` or `80ms linear`). Never scale or bounce elements on hover.
- **Iconography:** Use sharp, mitered, or square-capped icons (e.g., Material Symbols Sharp, Lucide with sharp corners, or custom `1.5px` stroke SVGs).

## 3. Color Tokens

Define and use these CSS custom properties across all pages and tools:

```css
:root {
  /* Surfaces */
  --bg-canvas: #0a0b0e; /* Main page backdrop */
  --bg-surface: #12141a; /* Tool cards, panels, inputs */
  --bg-elevated: #1a1d26; /* Hover states, active tabs */

  /* Borders */
  --border-hairline: #262a36; /* Default 1px structural grid lines */
  --border-active: #525b75; /* Focus rings, corner reticles */

  /* Typography */
  --text-primary: #f2f4f8; /* Headings, active values */
  --text-muted: #8a93a6; /* Metadata, descriptions, coordinates */

  /* Domain Accents (Extensible: each new section defines one --accent-<domain> token
     and assigns it to --section-accent on its section layout root.
     Use strictly for [DOMAIN] tags, active states, and 2px top/left bars—never full-surface color washes.) */
  --accent-val: #ff4655; /* Valorant tools */
  --accent-dnd: #e5a93b; /* D&D / Tabletop tools */
  --accent-nds: #34d399; /* Nintendo DS tools */
  --accent-sys: #38bdf8; /* System / Blog / General utilities */
  --section-accent: var(--accent-sys);
}
```

### Tailwind v4 Semantic Utilities (`@theme`)

`src/app/design-system.css` registers all design tokens in `@theme` and `@theme inline` so components use crisp semantic Tailwind classes instead of verbose arbitrary CSS-variable utility classes:

- **Surfaces:** `bg-canvas` (`#0a0b0e`), `bg-subtle` (`#0d0f14`), `bg-surface` (`#12141a`), `bg-elevated` (`#1a1d26`)
- **Borders & Dividers:** `border-hairline` / `divide-hairline` / `bg-hairline` (`#262a36`), `border-active` (`#525b75`)
- **Typography:** `text-ink` (`#f2f4f8`), `text-muted` (`#8a93a6`), `text-dim` (`#525b75`)
- **Accents:** `text-accent` / `bg-accent` / `border-accent` (dynamically bound to `var(--section-accent)` via `@theme inline`), plus explicit `val`, `dnd`, `nds`, and `sys` domain tokens (`text-val`, `border-dnd`, `text-nds`, `hover:text-sys`, etc.)
- **Section Accent Scoping Classes:** `.theme-val`, `.theme-dnd`, `.theme-nds`, `.theme-sys` set `--section-accent` on layout roots, cross-section cards, and portaled drawers so shared primitives in `src/common/` stay 100% domain-agnostic with zero inline `style` props.

**Styling Rule:** Never write raw arbitrary CSS-variable color utilities or inline `style` objects for theme borders/colors in JSX—use the `@theme` semantic classes and `.theme-*` scoping classes above, and extract repeated or multi-state styling into `cva(...)` variant functions rather than long inline `className` chains.

## 4. Typography Rules

- **Display & Headings:** Geometric condensed sans-serif (`Space Grotesk`, `Rajdhani`, or `Barlow Condensed`), uppercase or crisp sentence case, tight tracking.
- **Metadata, Indices & Inputs:** Monospace (`JetBrains Mono`, `IBM Plex Mono`, or `monospace`) for category tags (`[VALORANT]`, `[D&D]`, `[SYS]`), version numbers, buttons, and form controls.
- **Tabular Numbers:** Always apply `font-variant-numeric: tabular-nums;` on counters, dice rollers, timers, and calculators so numbers never jitter when updating.

## 5. Layout & Component Patterns

- **Collapsed Blueprint Grid & Alignment Fillers:** Render grids using `background-color: var(--border-hairline); gap: 1px; border: 1px solid var(--border-hairline);` with child cells set to `background-color: var(--bg-surface);`. Index grids (sections, tools) use equal-footprint cards (`3` cols desktop / `1` col mobile). Whenever a multi-column row has leftover slots, keep columns strictly aligned and pad the remainder with non-interactive, diagonal-hatched `404 // SECTOR_NOT_FOUND` or `503 // SERVICE_UNAVAILABLE` filler cells (omitted on 1-column mobile).
- **Corner Reticles:** Major section/tool cards and interactive panels feature subtle `6px` L-shaped corner brackets (`::before` / `::after`) in `--border-active`.
- **Top Telemetry Bar, Section-Scoped Chrome & Mobile Menu:** Keep the global top bar compact (`48px` height), left-aligned site index (`DISTURBO.ME // TOOL_INDEX`), and strictly **stable global destinations** (`[INDEX]`, `[BLOG]`, `[ABOUT]`) so adding new sections never crowds the header. On desktop (`>= md`), each domain section mounts its own compact **Section Sub-Nav Bar** underneath. On mobile (`< md`), collapse global links and active section sub-navigation into a discrete `0px` hamburger toggle (`[≡]` / `[✕]`) in the top bar that snaps open a sharp `1px`-bordered vertical menu—avoiding horizontal scrolling nav strips on narrow viewports. Each domain section owns its own **Section Footer** (e.g., Riot Games' legal disclaimer appears strictly inside `/valorant/*`, never on the Hub or other sections).
- **Desktop-Only Auxiliary Strips:** Secondary discovery strips (such as the 2-slot randomized cross-section Spotlight) render above primary grids on desktop (`>= md`) and are hidden on mobile (`390px`) so narrow viewports jump straight to primary content. Spotlights draw strictly from live internal tools plus our own `blog.disturbo.me` posts, which open in the same tab (never queued stubs or other external links).
- **Workbench Split, 1:1 Canvas Sizing & Mobile Preview Priority:** Interactive generator tools use a 2-column split inside a single collapsed `1px` grid on desktop (Parameters left, Live Preview right). Size the desktop preview column so `<canvas>` generators render at exact 1:1 CSS dimensions matching their export resolution (e.g., `700×350`) to avoid downscale artifacts, scaling down via `max-w-full h-auto` only on narrow viewports. On mobile (`< md`), stack the Live Preview **above** Parameters so users see immediate feedback without scrolling past form controls.
- **Input-to-Output Adjacency & Inline Action Pairing:** Keep primary inputs directly adjacent to their live output preview—never wedge secondary configuration toggles between them. Pair immediate actions (`[CLEAR]`, `[EXPORT_PNG]`, inline `[SELECT_FILE]` next to a `Custom` dropdown option) directly beside the control they act on, and dock secondary options cleanly to the side or bottom.
- **Interactive Tool UI & Control Thresholds:** Keep controls flat (`1px solid var(--border-hairline)`, `--bg-canvas` input fill, focus border snapping to `--accent-<domain>`). Active buttons or toggles invert colors or snap a `2px` top/left accent bar matching the tool's domain (`--accent-val`, `--accent-dnd`, or `--accent-sys`). Use flat `1px` segmented toggles for small discrete choices (`2–4` options), `0px` styled dropdowns for large lists (`5+` options), and inline `[COPY]` affordances on read-only monospace outputs.

## 6. Available Components, Hooks & Utilities

Always compose pages from the shared **Base UI (`@base-ui/react`) + CVA** Tactical HUD kit in `src/common/components/ui/` rather than repeating raw Tailwind class strings or native HTML controls:

### Tactical HUD UI Kit (`src/common/components/ui/`)

Import from `@/common/components/ui`:

- **`HudButton` & `hudButtonVariants`**: Flat `0px` button (`variant`: `'primary' | 'surface' | 'subtle' | 'accentOutline'`; `size`: `'xs' | 'sm' | 'md'`). `hudButtonVariants` can also style TanStack `<Link>` or `<a>` elements cleanly.
- **`HudBlueprintGrid`, `HudPanel` & `hudPanelVariants`**: Collapsed `1px` grid wrapper and cell panel supporting `reticle="none" | "corners" | "all"`, `accentEdge="none" | "top" | "left"`, and standardized `headerLeft` / `headerRight` bars. `hudPanelVariants` can also compose interactive `<Link>` or `<a>` cards cleanly.
- **`HudPageHeader`**: Standard `[DOMAIN_ID // TAG]` + uppercase display `<h1>` page heading.
- **`HudField`, `HudInput`, `HudTextarea`**: Form field wrapper with label + optional `tnum` counter/hint metadata and focus-accented `0px` inputs.
- **`HudSelect`**: Headless **Base UI `Select`** wrapper supporting grouped options (`HudSelectGroup[]`), keyboard navigation across groups, typeahead, `Enter`-to-close, accessible group `aria-label`s, dark `.hud-scroll` scrollbars, and in-place `disabled` state.
- **`HudSegmentedControl`**: Flat `1px` segmented toggle for `2–4` discrete choices (`aria-pressed`, automatic equal-width columns).
- **`HudToggle`**: Flat `1px` ON/OFF toggle button snapping a `2px` `top` or `left` `--section-accent` bar when active.
- **`HudCopyButton`**: Standardized `[COPY]` / `[COPIED]` button pairing `CopyIcon` with `HudButton` (`size` defaults to `'xs'`).
- **Adding new interactive primitives:** For future complex controls (e.g., D&D searchable `Combobox`, `NumberField`, `Tabs`, `Popover`, `Tooltip`, `Switch`), wrap the matching `@base-ui/react/*` primitive inside `src/common/components/ui/` with `0px` Tactical HUD styling.

### Shared Chrome & Icons (`src/common/components/`)

- **`TopBar`** (`TopBar.tsx`): Compact `48px` global telemetry bar with optional domain breadcrumb, desktop section sub-nav, and a **Base UI `Dialog`** mobile drawer (`48×48px` trigger with focus trap, `Escape` close, backdrop overlay, and automatic focus restoration).
- **`FillerCell` & `getFillerVariants(count, columns)`** (`FillerCell.tsx`): Non-interactive, diagonal-hatched `404 // SECTOR_NOT_FOUND` and `503 // SERVICE_UNAVAILABLE` alignment cells (`hidden md:flex` so automatically omitted on 1-column mobile).
- **`Icons`** (`Icons.tsx`): Sharp `1.5px` square-capped/mitered SVG icons (`ArrowRightIcon`, `ExternalLinkIcon`, `ShuffleIcon`, `DownloadIcon`, `CopyIcon`, `UploadIcon`, `BackspaceIcon`, `ClearIcon`, `ShiftOffIcon`, `ShiftOnceIcon`, `CapsLockIcon`, `MenuIcon`, `LockIcon`). Add new icons here rather than importing rounded icon sets.

### Global CSS Classes (`src/app/design-system.css`)

- **Structure & Scroll:** `.blueprint-grid`, `.blueprint-cell`, `.hud-canvas-bg`, `.filler-hatch`, `.hud-scroll` (thin dark scrollbars + `color-scheme: dark`)
- **Semantic Color Tokens:** Registered in `@theme` / `@theme inline` (`canvas`, `subtle`, `surface`, `elevated`, `hairline`, `active`, `ink`, `muted`, `dim`, `val`, `dnd`, `nds`, `sys`, `accent`)
- **Corner Reticles:** `.reticle`, `.reticle-all` (`.rc-tr` / `.rc-bl`)
- **Typography & Motion:** `.font-display`, `.font-mono-hud`, `.tnum` (`tabular-nums`), `.mech` (`80ms linear` transitions)
- **Form Controls:** `.hud-input` (focus border automatically snaps to `--section-accent`)

### Section Layouts & Reusable Domain Components

- **`HubLayout`** (`src/sections/hub/layout/HubLayout.tsx`): Applies `.theme-sys`, `max-w-5xl`, neutral hub footer.
- **`ValorantLayout`** (`src/sections/valorant/layout/ValorantLayout.tsx`): Applies `.theme-val`, `max-w-7xl` (fits 1:1 `700×350` canvases beside parameters on `xl:`), VALORANT sub-nav, and VALORANT-scoped Riot Games Legal Jibber Jabber footer.
- **`PortraitSelect`** (`src/sections/valorant/components/PortraitSelect.tsx`): Composes `HudField`, `HudSelect`, and inline `HudButton` (`[SELECT_FILE]` / `[CHANGE_FILE]`) for `Custom...` uploads plus `disabled` + `disabledHint` support.
- **`ShareLinkButton`** (`src/sections/valorant/components/ShareLinkButton.tsx`): Fixed-width `[COPY_LINK]` button for generator share links; reads `[COPIED_NO_IMAGE]` when an uploaded image was left out.

### Shared Hooks & Utilities (`src/common/hooks/`, `src/common/utils/`)

- **`useCopyToClipboard(resetDelayMs)`** (`useCopyToClipboard.ts`): Clipboard copy with keyed `copiedKey` state and automatic reset.
- **`useFontsReady(fontSpecs)`** (`useFontsReady.ts`): Loads specified `@font-face` rules and resolves when ready so `<canvas>` draws never flash fallback fonts.
- **`canvas.ts`**: `loadImage(src)` (cached `Promise` loader), `clearImageCache()`, `fillMultilineText(...)`, and `downloadCanvasPng(canvas, filename)` (native `canvas.toBlob()` download).
- **`cn(...)`** (`cn.ts`): `tailwind-merge` class combiner.
- **`normalizePath(pathname)`** (`path.ts`): Strips trailing slashes so directory URLs like `/about/` match their nav links and route metadata.

## 7. Verification Checklist

Before finishing any UI change:

1. Run `bun run test:all` (enforces Biome lint, 100% line coverage, zero `border-radius > 0` statically and at runtime, zero horizontal overflow, and Desktop `1440×900` / Mobile `390×844` Playwright checks).
2. Confirm all numeric outputs use `.tnum` (`tabular-nums`).
3. Reserve interactive `/browser` inspection at `1440px` and `390px` for brand-new visual designs or layout prototypes not yet covered by Playwright.
