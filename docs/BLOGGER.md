# BLOGGER INTEGRATION GUIDE: `blog.disturbo.me`

> [!IMPORTANT]
> `blog.disturbo.me` is hosted externally on **Blogger** (Contempo Dark theme, `version-1-3-3 variant-indie_dark`) rather than inside the `disturbo.me` SPA. This repository is the **single source of truth** for its Tactical HUD stylesheet and runtime HUD bootstrap script (`dist/blog/blog_styles.css` and `dist/blog/blog_hud.js`), published automatically via GitHub Pages. After the one-time 4-line `<head>` setup in Blogger, **all future CSS, TopBar, and sidebar link updates deploy automatically with zero Blogger Admin edits**.

---

## 1. Architecture & Single Source of Truth

Both Blogger assets are generated at build time by `scripts/blog/buildBlogAssets.ts` (invoked automatically by `scripts/postbuild.ts` during `bun run build`, or standalone via `bun run build:blog`):

```mermaid
flowchart LR
    DS["src/app/design-system.css\n(HUD color & font tokens)"] --> GEN["scripts/blog/buildBlogAssets.ts"]
    REG["src/sections/registry.ts\n(SITE_URL, GLOBAL_NAV_LINKS, SOCIAL_LINKS)"] --> GEN
    OVR["scripts/blog/contempo-overrides.css\n(Contempo Dark override rules)"] --> GEN
    GEN --> CSS["dist/blog/blog_styles.css\n(https://disturbo.me/blog/blog_styles.css)"]
    GEN --> JS["dist/blog/blog_hud.js\n(https://disturbo.me/blog/blog_hud.js)"]
```

| Generated Artifact          | Deployed URL                               | Derived From                                                                                | Deployment                                                      |
| :-------------------------- | :----------------------------------------- | :------------------------------------------------------------------------------------------ | :-------------------------------------------------------------- |
| `dist/blog/blog_styles.css` | `https://disturbo.me/blog/blog_styles.css` | `src/app/design-system.css` + `scripts/blog/contempo-overrides.css`                         | **Automatic on merge to `main`** (`Cache-Control: max-age=600`) |
| `dist/blog/blog_hud.js`     | `https://disturbo.me/blog/blog_hud.js`     | `src/sections/registry.ts` (`SITE_URL`, `SITE_BRAND_*`, `GLOBAL_NAV_LINKS`, `SOCIAL_LINKS`) | **Automatic on merge to `main`** (`Cache-Control: max-age=600`) |

### What `blog_hud.js` Does at Runtime

On `DOMContentLoaded` (or immediately if already parsed), `blog_hud.js` guards against `document.body.id === 'layout'` and then:

1. **Mounts the global `48px` Tactical HUD TopBar** (`DISTURBO.ME // TOOL_INDEX` + `[INDEX]`, active `[BLOG]`, `[ABOUT]`) as the first child of `<body>` (replacing any existing `header.hud-topbar` idempotently).
2. **Mounts the `// LINKS` sidebar widget** by replacing `#HTML1 .widget-content` (or creating `<div class="widget HTML" id="HTML1">` inside `.sidebar-container .sidebar_top` if the old `HTML1` gadget was deleted).
3. **Opens Blog History (`#BlogArchive1 details`) by default** while preserving native collapse/expand interaction.

Because `blog_styles.css` reserves `padding-top: 48px` on `.page_body` and `250px` on `.sidebar-container`, mounting causes zero layout shift (`CLS = 0`).

> [!NOTE]
> `public/assets/icons/*` (`icon.png`, `twitch.png`, `twitter.png`, `youtube.png`) remain preserved in `public/` for backwards compatibility with older external links or legacy HTML1 snapshots.

---

## 2. One-Time Blogger Setup

Perform these two steps once after deploying `main` to GitHub Pages. No `<body>` or `HTML1` gadget editing is needed.

### Step 1: Clear Legacy Custom CSS

In Blogger Admin: **Theme -> Customize -> Advanced -> Add CSS**

Remove any legacy rules (`#56744b`, `.navbar_link_*`, `#sidebar_bottom`, `.bg-photo-container`, etc.) and click **Save**. (`blog_styles.css` includes fallback overrides for `.navbar` and `#sidebar_bottom` during transitions, but clearing **Add CSS** keeps Blogger's `<style id='page-skin-1'>` clean.)

### Step 2: Link `blog_styles.css` and `blog_hud.js` in `<head>`

In Blogger Admin: **Theme -> Edit HTML**, paste directly before `</head>` and click **Save**:

```xml
<link rel='preconnect' href='https://fonts.googleapis.com'/>
<link rel='preconnect' href='https://fonts.gstatic.com' crossorigin='anonymous'/>
<link href='https://disturbo.me/blog/blog_styles.css' rel='stylesheet' type='text/css'/>
<script defer='defer' src='https://disturbo.me/blog/blog_hud.js'></script>
```

- Fonts need no tag of their own: `blog_styles.css` starts with an `@import` of `BLOG_FONTS_URL` (`scripts/blog/buildBlogAssets.ts`). The `preconnect` lines only speed it up.
- You do **not** need to edit `<body>` or drag gadgets in **Layout**: `blog_hud.js` mounts the TopBar and updates `#HTML1` automatically, and `blog_styles.css` orders `.sidebar_bottom` (`#BlogArchive1`, `order: 1`) above `.sidebar_top_wrapper` (`#HTML1`, `order: 2`).

---

## 3. Contempo Dark DOM Structure & CSS Constraints

When modifying `scripts/blog/contempo-overrides.css` or `scripts/blog/buildBlogAssets.ts`, respect these Blogger Contempo Dark invariants:

1. **Protect Blogger's Layout Editor (`body:not(#layout)` & `document.body.id === 'layout'`):**
   - Blogger loads the theme inside its drag-and-drop Layout admin UI with `<body id="layout">`.
   - Scope all CSS overrides to `body:not(#layout)` and return early in `blog_hud.js` when `document.body.id === 'layout'`.
2. **Strict Blogger Theme XML Validity (for `<head>` tags):**
   - Blogger Theme HTML is parsed as **strict XML**: `<link .../>` must be self-closing, boolean attributes must have values (`defer='defer'`, `crossorigin='anonymous'`), `<script>...</script>` must use explicit closing tags, and `&` in URLs must be escaped as `&amp;`.
3. **Hard Tactical HUD Geometry (`docs/UI_SPEC.md`):**
   - Enforce `border-radius: 0px !important;` and `box-shadow: none !important;` across `body:not(#layout) *`.
   - Hide Contempo's blurred hero backdrop (`.bg-photo-container`, `.bg-photo`, `.bg-photo-overlay`) so the `#0a0b0e` `32px` obsidian blueprint grid renders cleanly.
   - `tests/unit/invariants.test.ts` scans `scripts/blog/contempo-overrides.css` for forbidden `rounded-*`, blur `box-shadow`, or `border-radius > 0`.
4. **Desktop Sidebar Breakpoint (`1186px`):**
   - Contempo Dark switches between off-canvas drawer (`max-width: 1185px`) and fixed `250px` left rail (`min-width: 1186px`).
   - `.hamburger-menu` must remain explicitly hidden (`display: none !important`) at `min-width: 1186px`.
5. **Known Contempo CSS Traps Already Handled:**
   - `.flat-icon-button` sets `margin: -12px; padding: 12px; box-sizing: content-box;` — explicitly reset on `.return_link .back-button` and `.sharing-button .flat-icon-button`.
   - Captioned images sit in `table.tr-caption-container`, whose auto layout ignores `max-width` on the image and overflows phones — the table parts are set to `display: block`.
   - `.search form > *` and `.search-action` default to `display: none` until `.search.focused` — explicitly overridden to keep `#BlogSearch1` always visible in the compact sub-header strip.
   - `.jump-link.flat-button.ripple` wraps `<a>` — reset the wrapper's border/padding so only `.jump-link a` draws the button frame (preventing a double border).
   - `.byline.post-share-buttons` defaults to `width: 100%` — reset to `width: auto !important` inside `.post-share-buttons-top` so the share button right-aligns cleanly with the post date.
   - `.blogger svg` defaults to dark/orange fill — overridden to `var(--text-muted)` to stay legible on `#12141a`.

---

## 4. Local Development & Verification

```bash
# Regenerate dist/blog/{blog_styles.css,blog_hud.js} standalone
bun run build:blog

# Run unit tests for the blog generator, runtime DOM mounting, and repo invariants
bun test tests/unit/buildBlogAssets.test.ts tests/unit/invariants.test.ts

# Full build + lint + typecheck + 100% coverage + postbuild (writes dist/blog/*)
bun run build
```

- `tests/unit/buildBlogAssets.test.ts` verifies token extraction from `src/app/design-system.css`, sync with `GLOBAL_NAV_LINKS` and `SOCIAL_LINKS`, runtime DOM mounting/idempotency/`#HTML1` fallback/`body#layout` safety of `blog_hud.js`, and file emission.
- `tests/e2e/hub-and-invariants.spec.ts` asserts `/blog/blog_styles.css` and `/blog/blog_hud.js` are served with HTTP `200` from the built `dist/` bundle.
- For visual verification before merging, fetch live HTML from `https://blog.disturbo.me/` (and a post URL), strip legacy Add CSS, inject the 4 `<head>` tags pointing at local `dist/blog/blog_styles.css` and `dist/blog/blog_hud.js`, and inspect desktop (`1440x900`) and mobile (`390x844`) renders. Check a full post, not just the home page: confirm Space Grotesk and JetBrains Mono load, and that the page has no horizontal scroll.
- GitHub Pages serves `blog_styles.css` and `blog_hud.js` with `Cache-Control: max-age=600` (10 minutes); hard-refresh (`Ctrl+Shift+R`) after a deploy to verify live updates immediately.

---

## 5. Blog Posts in the Hub Spotlight

The Home Hub Spotlight mixes blog posts with the live tools. Data flows one way, at build time:

1. `vite.config.ts` calls `fetchBlogPosts()` (`scripts/blog/fetchBlogPosts.ts`), which reads the blog's public feed: `https://blog.disturbo.me/feeds/posts/summary?alt=json`. No API key is needed. The feed sends no CORS headers, so the browser cannot read it directly.
2. The newest `MAX_BLOG_POSTS` (4) posts are baked into the bundle as `__BLOG_POSTS__`. Entries without a title or a `https://blog.disturbo.me/` link are skipped.
3. `src/sections/hub/data/spotlightPool.ts` appends them to `SPOTLIGHT_TOOLS` as same-tab `[BLOG]` cards.

**Refresh:** `.github/workflows/deploy.yml` rebuilds daily at 05:17 UTC. To publish a post sooner, open the workflow in the Actions tab and press **Run workflow**. GitHub pauses scheduled workflows after 60 days without repository activity; re-enable it from the same tab.

**If the feed is down:** the reader tries 3 times. Then the build logs a warning and ships without `[BLOG]` Spotlight cards. They return on the next build that can read the feed (at the latest, the next successful daily run).

---

## 6. Link Preview Cards for Blog Posts

Blogger uses the **first picture in a post** as its link preview (`og:image`), including pictures hosted elsewhere. A post can ask for a `[BLOG]` card by starting with a hidden picture that points at the address it wants. In the editor's HTML view, at the very top:

```html
<img src="https://disturbo.me/blog/og/my-card.jpg" style="display:none" />
```

Every build reads the posts, finds these lines, and draws each card at that address (`scripts/blog/blogCards.ts`, `scripts/og/render.ts`, `scripts/og/cards.tsx`).

- **Name:** anything under `https://disturbo.me/blog/og/` made of letters, numbers, `-`, `_`, and `/`, ending in `.jpg`. Use a different name per post. Other names are skipped with a warning in the deploy log.
- **Picture inside the card:** the post's first visible picture. To choose another, add `data-art` with a full URL or a path on this site: `<img src="https://disturbo.me/blog/og/my-card.jpg" data-art="/assets/disturbo.png" style="display:none" />`.
- **Posts without the line** keep their first picture as the preview.
- **Post list thumbnails:** Blogger also uses the first picture for the square thumbnail on the blog's home page, which would cut the card. `blog_hud.js` reads each such post from the blog's own feed and shows its first visible picture instead, or no thumbnail if it has none. `data-art` does not change the thumbnail. If the post cannot be read, Blogger's thumbnail stays.

The card exists only after the next deploy: publish, run the workflow (Actions tab → **Run workflow**) or wait for the daily run, and only then share the link. If the feed or a blog card fails, the deploy still goes out without blog cards until the next run.
