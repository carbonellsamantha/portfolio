# smashley.net design system

Single source of truth: `design-system/tokens.json` (Tokens Studio format).
Edit it, then run `python3 design-system/build-tokens.py` — this regenerates
`css/tokens.css` and `css/typography.css`. Never hand-edit those two files.

The Figma file (smashley.net — Portfolio Mockup) mirrors the same names:

| Concept | tokens.json | CSS | Figma |
|---|---|---|---|
| Color primitive | `color.purple.700` | `--color-purple-700` | Primitives `color/purple/700` |
| Semantic color (light/dark) | `color.bg.page` | `--color-bg-page` | Semantic `color/bg/page` (Light/Dark modes) |
| Text style | `typography.text.title-card` | `.text-title-card` | text style `text/title-card` |
| Radius | `radius.md` | `--radius-md` | Layout `radius/md` |
| Shadow | `shadow.card` | `--shadow-card` | effect style `shadow/card` |
| Spacing scale (4px base) | `space.4` (`space.1_5` = 6px) | `--space-4` | Layout `space/4` (`space/1-5`) |
| Spacing roles | `spacing.gutter`, `.section`, `.card-padding`, `.grid-gap`, `.stack-sm/md/lg`, `.inline-gap` | `--spacing-*` | Layout `spacing/*` (aliases of `space/*`) |
| Layout | `layout.content-width`, `layout.frame-width` | `--layout-*` | Layout `layout/*` |

Dark mode follows the system (`prefers-color-scheme`). Only tokens whose dark value
differs are emitted in the dark block of `tokens.css`.

Page content is 1026px wide (`layout/content-width`). `--container-width` = content width + 2rem side padding (1090px), so at a 1440 viewport content starts at x=207, matching Figma.

## CSS files (load order)
1. `css/tokens.css`      — generated variables
2. `css/theme.css`       — maps legacy names (`--purple`, `--ink`, `--bg`…) to tokens
3. `css/typography.css`  — generated `.text-*` classes (home page)
4. `css/components.css`  — button, nav (+ `js/nav.js`), philosophy card, case card, tag, viewport frame
5. `css/page.css`        — shared page layout for `index.html` and `work.html` (container, hero, wave divider, case grid, footer)
6. `css/case-study.css` + `css/carousel.css` (+ `js/carousel.js`) — shared by the four case-study pages

## Components (CSS class ↔ Figma component)
| CSS | Figma |
|---|---|
| `.btn` `.btn-primary/-secondary/-tertiary` `.btn-strong` (`:hover`, `:active`) | button (Hierarchy × Bold text × State) |
| `.section-header` + `.btn-secondary.btn-strong` | Case Studies heading row with the "View all" button (home) |
| `.hero.hero-stacked` + `.case-studies-grid` | Work page Hero (eyebrow, "My work", 2×2 case cards) |
| `.site-nav` (+ `.is-shrunk`, `js/nav.js`) | Nav (Shrink=False / Shrink=True). Fixed to the top on every page; shrinks on scroll. Uses tertiary buttons; current page = `aria-current`. |
| `.phil-card` | Philosophy Card |
| `.case-card` | Case Card |
| `.wave-divider` | Wave Divider |
| `.cs-section-title` / `.cs-section-icon` | Section Title |
| `.cs-meta-item` | Meta Item |
| `.cs-solution-card` (`.green`, `.green-dark`) | Solution Card (Tone, Show Insight) |
| `.cs-stat-card` | Stat Card (Tone) |
| `.tag` | Tag |
| `.cs-findings` | Findings Box |
| `.cs-reflections-box` | Reflections Box |
| `.fun-fact` (About) | FunFactCard |
| `.carousel` (`data-carousel`, built by `js/carousel.js`) | Carousel |
| `.carousel-arrow` (`-prev` / `-next`) | Carousel Arrow (Direction, State) |
| `.carousel-counter` | Carousel Counter |
| `.carousel-dot` (`.active`) | Carousel Dot (State) |
| `.carousel-card` | Carousel Card |
| `.clients` / `.clients-logos` / `.client-logo` (inline SVG sprite at top of `index.html`) | "Selected companies & clients" frame; logos bound to `color/text/primary`, plate to `color/bg/page` |
| `body::before` viewport frame | screen stroke bound to `color/border/frame` + `layout/frame-width` |

## Known gaps
- Client logos are monochrome (JB Hunt's yellow accent is not carried into code). To add a logo, add a `<symbol id="logo-name">` to the sprite and a matching `<svg class="client-logo"><use href="#logo-name"/></svg>`; marks must have no hardcoded fill so they follow `--color-text-primary`.
- `layout/page-margin` (207px) is design-time only: it is the side margin at the 1440 frame; in code the content is centered at `--layout-content-width`.
- Emoji and carousel icon strokes are not bound to variables. Thumbnail gradients use `color/bg/media-start` / `media-end` (`--color-bg-media-*`).

## Carousel usage
```html
<div class="carousel" data-carousel>
  <script type="application/json" data-carousel-slides>
    [{ "title": "…", "text": "…", "img": "images/…png", "alt": "…" }]
  </script>
</div>
<script src="js/carousel.js" defer></script>
```
Link `css/carousel.css` in the page head. The script builds the arrows, counter, slide and dots; slides are plain data per page.

## Color palette rules
Keep the palette small — add a new primitive only when no existing step fits.
- Purple: 50, 100, 200, 400, 600, 700, 800, 900, 950. Neutral: 0, 50, 200, 400, 700, 800, 900, 950. Green: 600, 800. Plus pink 300 and a few alpha whites/blacks.
- Components use semantic tokens (`color/bg/*`, `color/text/*`, `color/border/*`), never primitives or raw hex/rgba.
- Purple roles: 700 brand (text, nav, tag, frame, hover), 600 controls/primary button, 400 light accent (dark-mode text, control hover), 800 pressed, 200 dots/subtle pressed, 900 dark text.

## Spacing rules
- All Figma padding and gaps are bound to `space/*` (scale: 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 56, 64, 96, 128) or `layout/page-margin`.
- In code use `var(--space-*)` / `var(--spacing-*)`; no raw px/rem for padding, margin or gap.

## Pages
`index.html` (Home), `work.html` (Work landing, linked from the nav and from "View all"), `about.html`, and the five case studies (including `nuano.html`, listed first on Home and Work). Figma frames: Homepage, Work, About Me, Case Study, Case Study — Nuano.

Nuano's temporary visuals are exported as small hand-built SVGs in `images/nuano/` (live text, Inter with system fallback). Replace them with final art by swapping the files or the `img` paths; the page markup doesn't change.

## Nav behavior
Large nav (`layout/nav-height` 160, logo `layout/nav-logo` 80) at the top of the page; once scrolled more than 16px `js/nav.js` adds `.is-shrunk` (`layout/nav-mini-height` 96, logo `layout/nav-logo-shrunk` 32, `color/bg/subtle` fill, bottom border, `shadow/nav`). The nav is `position: fixed`; `body` reserves the large height, so the page never jumps. Every page (home, work, about, four case studies) includes the same markup + `js/nav.js`. Case-study pages mark Work with `aria-current="true"`.
