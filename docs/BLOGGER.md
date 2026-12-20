# BLOGGER INTEGRATION GUIDE: `blog.disturbo.me`

> [!IMPORTANT]
> `blog.disturbo.me` is hosted externally on **Blogger** (Contempo Dark theme, `version-1-3-3 variant-indie_dark`) rather than inside the `disturbo.me` SPA. This repository is the **single source of truth** for its Tactical HUD stylesheet, global TopBar markup, and sidebar links widget, which are built into `dist/blog/*` and published via GitHub Pages.

---

## 1. Architecture & Single Source of Truth

All three Blogger assets are generated at build time by `scripts/blog/buildBlogAssets.ts` (invoked automatically by `scripts/postbuild.ts` during `bun run build`, or standalone via `bun run build:blog`):

```mermaid
flowchart LR
    DS["src/app/design-system.css\n(HUD color & font tokens)"] --> GEN["scripts/blog/buildBlogAssets.ts"]
    REG["src/sections/registry.ts\n(SITE_URL, GLOBAL_NAV_LINKS, SOCIAL_LINKS)"] --> GEN
    OVR["scripts/blog/contempo-overrides.css\n(Contempo Dark override rules)"] --> GEN
    GEN --> CSS["dist/blog/blog_styles.css\n(auto-deployed to disturbo.me/blog/blog_styles.css)"]
    GEN --> TOP["dist/blog/blog_topbar.html\n(paste once after &lt;body&gt; in Blogger Theme HTML)"]
    GEN --> NAV["dist/blog/blog_navbar.html\n(paste once into Blogger Layout HTML1 gadget)"]
```

| Generated Artifact           | Deployed URL                                | Derived From                                                                | How Updates Reach `blog.disturbo.me`                                                                                                           |
| :--------------------------- | :------------------------------------------ | :-------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `dist/blog/blog_styles.css`  | `https://disturbo.me/blog/blog_styles.css`  | `src/app/design-system.css` + `scripts/blog/contempo-overrides.css`         | **Automatic on deploy to `main`** (hotlinked in Blogger `<head>`, `Cache-Control: max-age=600`).                                               |
| `dist/blog/blog_topbar.html` | `https://disturbo.me/blog/blog_topbar.html` | `src/sections/registry.ts` (`SITE_URL`, `SITE_BRAND_*`, `GLOBAL_NAV_LINKS`) | **Manual copy-paste** into Blogger Theme HTML right after `<body>` — only needed when global nav tabs (`[INDEX]`, `[BLOG]`, `[ABOUT]`) change. |
| `dist/blog/blog_navbar.html` | `https://disturbo.me/blog/blog_navbar.html` | `src/sections/registry.ts` (`SOCIAL_LINKS`)                                 | **Manual copy-paste** into Blogger Layout `HTML1` gadget — only needed when `SOCIAL_LINKS` change.                                             |

> [!NOTE]
> `public/assets/icons/*` (`icon.png`, `twitch.png`, `twitter.png`, `youtube.png`) are also preserved as legacy compatibility assets in case older Blogger revisions or external links still reference them.

---

## 2. One-Time Blogger Setup (and Manual Markup Updates)

Run `bun run build:blog` (or fetch the deployed files under `https://disturbo.me/blog/`) after merging changes to `main`.

### Step 1: Clear Legacy Custom CSS

In Blogger Admin: **Theme -> Customize -> Advanced -> Add CSS**

Remove any legacy rules (`#56744b`, `.navbar_link_*`, `#sidebar_bottom`, `.bg-photo-container`, etc.) and click **Save**. (`blog_styles.css` includes fallback overrides for `.navbar` and `#sidebar_bottom` during transitions, but clearing **Add CSS** keeps Blogger's `<style id='page-skin-1'>` clean.)

### Step 2: Link Fonts & `blog_styles.css` in `<head>`

In Blogger Admin: **Theme -> Edit HTML**, paste directly before `</head>`:

```xml
<link rel='preconnect' href='https://fonts.googleapis.com'/>
<link rel='preconnect' href='https://fonts.gstatic.com' crossorigin='anonymous'/>
<link href='https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&amp;family=Space+Grotesk:wght@400;500;600;700&amp;display=swap' rel='stylesheet'/>
<link href='https://disturbo.me/blog/blog_styles.css' rel='stylesheet' type='text/css'/>
```

### Step 3: Paste the Global TopBar After `<body>`

In **Theme -> Edit HTML**, locate the opening `<body ...>` tag and paste the full generated contents of `dist/blog/blog_topbar.html` immediately after it, then click **Save**.

- Renders the fixed `48px` Tactical HUD TopBar (`DISTURBO.ME // TOOL_INDEX` on the left; `[INDEX]`, active `[BLOG]`, `[ABOUT]` on the right) matching `src/common/components/TopBar.tsx`.
- Includes a 1-line `DOMContentLoaded` script that sets `open = true` on `#BlogArchive1 details` so **Blog history** opens by default while remaining natively collapsible.

### Step 4: Update the Sidebar Links Gadget (`HTML1`)

In Blogger Admin: **Layout -> Sidebar (Top) -> `HTML1`** (HTML/JavaScript gadget):

Replace the gadget content with the full generated contents of `dist/blog/blog_navbar.html` and click **Save**.

- You do **not** need to drag gadgets in Blogger Layout to reorder the sidebar: `blog_styles.css` sets `flex-direction: column` on `.sidebar-container` with `.sidebar_bottom` (`#BlogArchive1`, `order: 1`) above `.sidebar_top_wrapper` (`#HTML1`, `order: 2`).

---

## 3. Contempo Dark DOM Structure & CSS Constraints

When modifying `scripts/blog/contempo-overrides.css` or `scripts/blog/buildBlogAssets.ts`, respect these Blogger Contempo Dark invariants:

1. **Protect Blogger's Layout Editor (`body:not(#layout)`):**
   - Blogger loads the theme stylesheet inside the Layout drag-and-drop admin UI with `<body id="layout">`.
   - Scope all global geometry, background, layout, and widget overrides to `body:not(#layout)` and hide `.hud-topbar` on `body#layout`.
2. **Strict XML + HTML5 Dual Validity:**
   - Blogger Theme HTML is parsed as **strict XML**: every `<link .../>` must be self-closing, every attribute must be quoted (`crossorigin='anonymous'`), and every `&` in URLs/scripts must be escaped (`&amp;`).
   - Simultaneously, browsers parse the served page as **HTML5**, where self-closing non-void elements like `<span .../>` do **not** close and will swallow sibling elements. Always emit explicit closing tags (`<span class='hud-topbar-dot'></span>`, `<path ...></path>`).
   - Keep inline `<script>` inside `blog_topbar.html` free of raw `<`, `>`, and `&` characters (or wrap in XML CDATA).
3. **Hard Tactical HUD Geometry (`docs/UI_SPEC.md`):**
   - Enforce `border-radius: 0px !important;` and `box-shadow: none !important;` across `body:not(#layout) *`.
   - Hide Contempo's blurred hero backdrop (`.bg-photo-container`, `.bg-photo`, `.bg-photo-overlay`) so the `#0a0b0e` `32px` obsidian blueprint grid renders cleanly.
   - `tests/unit/invariants.test.ts` scans `scripts/blog/contempo-overrides.css` for forbidden `rounded-*`, blur `box-shadow`, or `border-radius > 0`.
4. **Desktop Sidebar Breakpoint (`1186px`):**
   - Contempo Dark switches between off-canvas drawer (`max-width: 1185px`) and fixed `250px` left rail (`min-width: 1186px`).
   - `.hamburger-menu` must be explicitly hidden (`display: none !important`) at `min-width: 1186px` because our custom button rule overrides Contempo's default display rule.
5. **Known Contempo CSS Traps Already Handled:**
   - `.flat-icon-button` sets `margin: -12px; padding: 12px; box-sizing: content-box;` — explicitly reset on `.return_link .back-button` and `.sharing-button .flat-icon-button`.
   - `.search form > *` and `.search-action` default to `display: none` until `.search.focused` — explicitly overridden to keep `#BlogSearch1` always visible in the compact sub-header strip.
   - `.jump-link.flat-button.ripple` wraps `<a>` — reset the wrapper's border/padding so only `.jump-link a` draws the button frame (preventing a double border).
   - `.byline.post-share-buttons` defaults to `width: 100%` — reset to `width: auto !important` inside `.post-share-buttons-top` so the share button right-aligns cleanly with the post date.
   - `.blogger svg` defaults to dark/orange fill — overridden to `var(--text-muted)` to stay legible on `#12141a`.

---

## 4. Local Development & Verification

```bash
# Regenerate dist/blog/{blog_styles.css,blog_topbar.html,blog_navbar.html} standalone
bun run build:blog

# Run unit tests for the blog generator and repo invariants
bun test tests/unit/buildBlogAssets.test.ts tests/unit/invariants.test.ts

# Full build + lint + typecheck + 100% coverage + postbuild (writes dist/blog/*)
bun run build
```

- `tests/unit/buildBlogAssets.test.ts` verifies token extraction from `src/app/design-system.css`, sync with `GLOBAL_NAV_LINKS` and `SOCIAL_LINKS`, strict XML/HTML5 safety, and file emission.
- `tests/e2e/hub-and-invariants.spec.ts` asserts `/blog/blog_styles.css`, `/blog/blog_topbar.html`, and `/blog/blog_navbar.html` are served with HTTP `200` from the built `dist/` bundle.
- For visual verification of CSS changes before merging, fetch live HTML from `https://blog.disturbo.me/` (and a post URL), inject `dist/blog/blog_styles.css`, `dist/blog/blog_topbar.html`, and `dist/blog/blog_navbar.html` into a scratch copy, and inspect desktop (`1440x900`) and mobile (`390x844`) renders.
- Note that GitHub Pages serves `blog_styles.css` with `Cache-Control: max-age=600` (10 minutes); hard-refresh (`Ctrl+Shift+R`) after a deploy to verify live updates immediately.
