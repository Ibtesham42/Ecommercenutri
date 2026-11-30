# CMS — Hero Slider, Banners, Homepage, 3D Showcase, Content Pages, Stories

> Part of the [Nutriyet docs](../CLAUDE.md#documentation-index). All admin CMS is gated
> by the **`appearance`** permission (super admins always pass).

## Conventions

Reuse RBAC (`requirePermission("appearance")` / `guardSection`), `AdminResult` actions,
Zod schemas in `lib/validations/admin.ts`, `ImageUploadField` + Cloudinary, `cldUrl` for
delivery. Reordering uses native HTML5 DnD + a `reorder(ids[])` action (no DnD library).
Singletons extend `StoreSetting`; lists are new additive models. Storefront CMS
components **render nothing when empty/disabled** (fully additive).

**Backlog (one phase per turn):** Navigation Builder (`MenuItem`); Footer Builder; Media
Library (`MediaAsset` + Cloudinary); popups/ads. SEO Phase 2: per-page/product/blog SEO
overrides, per-section share images, schema toggles, editable robots/sitemap.

## Hero Slider

- `HeroSlide` model; admin `/admin/hero` with drag-reorder, duplicate, schedule, publish
  toggle, live preview (`components/admin/hero-slider-manager.tsx`,
  `lib/actions/admin/hero.ts`, `lib/queries/home.ts`). Storefront
  `components/storefront/hero-slider.tsx` renders right after Stories **only when active
  slides exist**.
- **Video pipeline** — all video delivery goes through **`lib/video.ts`** (client-safe;
  HLS/DASH/watermark seams documented there). `cldVideoVariant` = H.264 MP4, `c_limit`
  (**never upscales/server-crops** — CSS `object-cover` frames it; the old
  `w_1920,c_fill` upscale was the "blurry hero video" bug), adaptive 1080/720/480 rung
  picked client-side from viewport + network (Save-Data/2g/3g step down) in
  `banner-video.tsx`. Per-slide **quality profile** (`HeroSlide.videoQuality`:
  max/balanced/eco → `q_auto:best/good/eco`), **poster** (auto first frame, picked
  thumbnail frame, or custom upload) and **`videoMeta`** (Json: resolution/duration/size/
  codec/fps/bitrate captured from the direct Cloudinary upload response via
  `ImageUploadField`'s `onUploadInfo` + XHR progress %).
- **Deleting/replacing slide media destroys the Cloudinary assets** (original + derived +
  CDN-invalidated) via `lib/cloudinary.ts#destroyAssetByUrl` — guarded so an asset shared
  by a duplicated slide is kept, and scoped to the `nutriyet/` namespace only.

## Product Reveal Animation (hero overlay)

Optional premium packet-pour animation overlaid on the hero slider (packet fades in →
jagged rip-strip tears off → packet tilts → makhana pieces fall/bounce/roll to rest via a
tiny semi-implicit Euler integrator → hold → fade → loop).

- Config in the additive **`StoreSetting.heroReveal` JSON blob** (migration `hero_reveal`;
  `lib/hero-reveal.ts` resolver — client-safe, `heroRevealLive` = enabled + packet image
  set) with every timeline/physics constant in `lib/hero-reveal-config.ts` (one tunable
  sheet: TIMELINE, PHYSICS, clip-path tear geometry, built-in SVG makhana sprite,
  responsive STAGE presets).
- Storefront `components/storefront/hero-reveal/*`: the shell (`hero-reveal-overlay.tsx`,
  statically imported by the homepage) is `aria-hidden` + `pointer-events-none` +
  `contain:strict` so it never shifts layout or blocks slider swipe/arrows/CTAs; the rAF
  engine (`reveal-engine.tsx` + `physics.ts`) is a **lazy chunk** (`next/dynamic
  ssr:false`, armed on first in-view via the shared showcase `useInView`, paused
  off-screen/tab-hidden, per-frame writes to refs only). Reduced-motion users get a
  static opened packet (engine chunk never loads); an ErrorBoundary→null keeps the hero
  from ever blanking.
- Homepage (`page.tsx`) wraps the slider in a `relative` div ONLY when live — disabled =
  markup byte-identical; the overlay auto-picks the side away from right-aligned slide
  copy (small top-corner stage on mobile, bottom corner md+).
- Admin card on `/admin/hero` (`components/admin/hero-reveal-card.tsx`,
  `updateHeroReveal` in `lib/actions/admin/hero.ts`): enable toggle (Zod blocks enabling
  without a packet image), packet/piece `ImageUploadField`s (folder `hero-reveal`;
  replaced images destroyed on Cloudinary), speed/delay/piece-count ranges, live preview
  Dialog rendering the real overlay with the `preview` prop (forces armed/active).

## Banner Manager

- `Banner` model + named-placement registry (`lib/banners.ts`: `homeTop`/`productsTop`/
  `categoryTop`); admin `/admin/banners` (create/edit, desktop+mobile images, link to
  product/category/URL, priority, schedule, publish, duplicate, delete).
- Storefront `<BannerStrip position>` (`components/storefront/banner-strip.tsx`, reads
  `lib/queries/banners.ts#getBanners`) renders active in-schedule banners by priority and
  renders nothing when empty. **New placement = add a key to `BANNER_POSITIONS` + drop a
  `<BannerStrip position>` in.**
- Banners support optional dark-mode images (`desktopImageDark`/`mobileImageDark`, light
  fallback), smart focal-point mobile crops (`cldUrl` `gravity:"auto"`/`dpr:"auto"`) and a
  responsive `<picture>` via shared `banner-card.tsx`; the admin form has a live
  theme/viewport preview.

## Homepage Section editor

- Every content section is editable, not just order/visibility. `HomeSection.content`
  (JSON) overrides typed defaults in `lib/home-content.ts`;
  `getHomeSectionsContent()` merges them. The editable sections (hero, aiBanner, catalog
  headings, whyChooseUs, testimonials) render from shared
  `components/storefront/home/*` components reused by the admin live preview
  (`components/admin/home-section-editor.tsx`). Edit/save/reset via
  `saveHomeSectionContent`/`resetHomeSectionContent`; homepage is identical until edited.
- stories/heroSlider keep their dedicated managers (editor kind `none`). Behavioral
  **`trending`** and **`combos`** (Shop by Goal) sections are registry-driven too.
- **Add a section:** add a key to `HOME_SECTIONS` + a content default + a keyed node in
  `app/(storefront)/page.tsx`.
- **Hero Banner (`hero`)** is the type-led arch hero: copy from `content.hero` + a real
  product photo ("spotlight") = the first in-stock best seller, then featured product,
  with a photo; its caption shows the live price. No spotlight → copy spans the band
  (the admin preview renders this way).
- **Promotion order:** when a hero (`hero`/`heroSlider`) is shown, the `homeTop` banner
  renders directly below it, never above the brand. Spin & Win follows Best sellers when
  that section is visible (else the hero).
- **Hero + Hero Slider both on:** the slider no longer renders as a second hero repeating
  the same headline — its slides become `SpotlightBand` (portrait 3:4 tiles, uncropped
  product videos; slide title/link used when set), placed after the last product section.
- **No repeated products:** walking the admin order, `bestSellers` → `deals` → `featured`
  each drop products an earlier section shows (fetched with `DEDUPE_HEADROOM` extra);
  `deals` hides below 3, curated `featured` keeps its full list if de-duping leaves < 3.
  Trending and "Picked for you" exclude everything shown.
- **Testimonials render genuine reviews only** (`getHomeReviews` in
  `lib/queries/trust.ts`: approved, 4★+, comment ≥20 chars, verified purchases first,
  up to 6). Fewer than `MIN_HOME_REVIEWS` (3) → the section renders nothing. Stored
  `content.items` are legacy and never shown; the admin editor sets title/subtitle
  only. Reviewer names are first name + last initial (`lib/reviewer-name.ts`).
- **Copy defaults follow the brand claim rules** (`lib/home-content.ts`): no blanket
  purity/preservative claims, no health promises, no invented stats or quotes.
- Categories with no active products are hidden on the homepage, `/categories` and in
  the header menus (`getCategories` / the nav tree count active products only).

## 3D Showcase

- Premium Apple/Tesla-style WebGL hero showcase at the top of the homepage —
  `@react-three/fiber` + `drei` + `@react-three/postprocessing` (procedural Lightformer
  environment — no external HDRI; MeshReflectorMaterial mirror floor; PBR/clearcoat
  product plane; contact shadow; idle float + cursor/gyro parallax + camera drift; subtle
  bloom/DoF/vignette; crossfade between products). Fully reduced-motion gated.
- **The whole WebGL stage is lazy** (`next/dynamic` `ssr:false`, mounts only once scrolled
  into view) so it never blocks first paint and shared First-Load JS stays ~103 kB; the
  render loop pauses off-screen/tab-hidden (IntersectionObserver + `frameloop`), is
  **perf-tiered** (mobile/low-power drops DoF/shadows/resolutions — lightweight heuristic,
  no `detect-gpu`), disposes textures on swap/unmount, survives WebGL context loss (error
  boundary → flat fallback image).
- Engine: `components/storefront/showcase-3d.tsx` (SSR chrome + lazy boundary) +
  `components/storefront/showcase/*`. **Catalog** of presets/flags in `lib/showcase.ts`
  (10 animations, 5 backgrounds, motion flags, 0-100 knobs); **all numeric look/motion
  constants** in `lib/showcase-config.ts` (one tunable place).
- Admin `/admin/showcase`: global enable (`StoreSetting.showcase3dEnabled`) + unlimited
  `ShowcaseItem` rows. **Admin uploads ONE image**:
  `components/admin/showcase-image-field.tsx` + `lib/showcase-image.ts` EXIF-correct it,
  remove the background **in-browser** (`@imgly/background-removal`, lazy WASM; needs the
  `onnxruntime-web` peer dep), alpha-bbox auto-frame, and upload BOTH the original
  (→ `image`) and the cutout (→ `imagePng`); the stage prefers the cutout.
  Low-confidence removal falls back to the original (toggle + URL-paste keyless fallback).
  Featured-product link, animation/background, rotation/float/zoom sliders, drag-reorder,
  duplicate, publish toggle, live WebGL preview (reuses the storefront component).
- Storefront reads `getActiveShowcase()`; renders nothing unless enabled with published
  items.

## Content pages & editors

- `/blog` + `/blog/[slug]` — `BlogPost` model, `lib/queries/blog.ts`; published posts
  (sanitized HTML), empty-state friendly, Article + Breadcrumb JSON-LD. The Journal index
  (`getJournalIndex`: reading time + server-side search text) shows a masthead, the latest
  post as the featured band and the rest as story rows; topics are the posts' own **tags**
  (`?topic=<slug>`, never invented categories) and `?q=` searches title/excerpt/tag/body.
  Articles render through `lib/journal.ts#prepareArticleHtml` (presentation only — stored
  HTML untouched): a leading line repeating the title is dropped and each h3
  "Ingredients"/"Method" + its list becomes a `.recipe-block`. Contents list h2s only
  (closed on phones); the excerpt is a standfirst unless it repeats the opening paragraph;
  previous/next by `publishedAt`; related = same tag first. Styles: `.journal-prose`.
  **Admin** `/admin/blog` (`blog-manager.tsx`, `lib/actions/admin/blog.ts`): CRUD
  (title/auto-slug, excerpt, HTML content, cover, author, tag, publish toggle + date) with
  `<BulkBar>`; content `sanitizeRichText`-sanitized on save; saves revalidate blog +
  sitemap.
- `/shipping`, `/privacy`, `/terms` — `ContentPage` model overrides the professional
  defaults in `lib/legal-content.ts` (shared `LegalPageView`); works with zero rows.
  **Admin** `/admin/legal` (`legal-manager.tsx`, `lib/actions/admin/content.ts`):
  per-page editor — `saveContentPage` upserts a sanitized override; `resetContentPage`
  deletes it (falls back to default). Pre-fills from `legalDefaultHtml`, shows
  Custom/Default status.
- `/contact` — `ContactMessage` model; `submitContactMessage` (Zod + rate-limit + persist
  + best-effort email); business info, FAQ, map. **Admin inbox** `/admin/messages`
  (reply + status + delete + bulk).
- `/track` — public guest order tracking: `trackOrder(orderNumber, email)` matches the
  checkout email, returns a trimmed DTO + status timeline (no auth).
- `/support` — help hub. Footer "Track Order" points at `/track`.
- `/about` — CMS-managed brand story (see **About page CMS** below). Automatic imagery is
  live data via `lib/queries/about.ts` (`getAboutStory`): the best-selling makhana
  product's first two gallery photos (later slots are often label/FSSAI shots), journal
  posts tagged "Makhana" + a recipe post for the pond → pop → kitchen steps, and in-stock
  products *named* makhana. Any missing piece is dropped, never faked. `getBrandPhoto()`
  also feeds the desktop sign-in panel.

## About page CMS + social links

**Admin** `/admin/about` (`guardSection("appearance")`; actions
`lib/actions/admin/about.ts`, all `requirePermission("appearance")`). Catalog
`lib/about-content.ts` (client-safe single source: section registry, defaults = the
brand's approved copy, Zod schema, readiness rules); view
`components/storefront/about/about-view.tsx` renders both the live page and the preview.

- **Storage — no migration.** Rows in the existing section-CMS table `HomeSection` under
  keys the homepage registry never uses: `page:about` = `{ published, publishedAt, draft,
  draftSavedAt }` (ISO strings — cache-safe) and `site:social-links` = `{ links }`. The
  homepage reader excludes `page:`/`site:` keys. Writes invalidate the `home` cache tag.
- **Draft → preview → publish.** Save draft never touches `/about`; `/about/preview`
  (admin-only, 404 for anyone else, noindex) renders the draft with placeholders; Publish
  copies the editor content to `published` and clears the draft; Discard drops the draft.
- **Sections** (hero fixed first): story, mithila, founder, team, mission, philosophy,
  quality, gallery, social, pantry, products, cta — reorder + on/off. Owner-only content
  (founder message, team, mission/vision, behind-the-brand photos) starts EMPTY and an
  enabled section stays off the live page until filled (`sectionBlocker`); a team profile
  is public only with a name + visible. Nothing about real people is invented.
- **Images** go through `ImageUploadField` (direct signed Cloudinary upload, folder
  `about`); alt text required for hero/Mithila/gallery photos, defaulted from the name for
  portraits. Text is plain (blank line = paragraph) — no HTML stored or rendered. Links:
  `/path`, `#anchor` or `https://` only.
- **Social links** (`lib/social-links.ts`, editor in the About page's Social tab) are the
  single place profiles are managed: platform, display name, URL (https + platform host
  checked), on/off, order. Saved live; standard platforms are mirrored into
  `StoreSetting.instagram/facebook/youtube/twitter` + `seo.linkedin/pinterest/telegram` so
  existing readers stay in step; Appearance and SEO → Links now point here and no longer
  write those fields. Until first saved, the list is seeded from those saved fields (never
  `siteConfig.social` placeholders). Consumers: footer icons (WhatsApp excluded — the
  contact block has it), the About "Follow our journey" section (Instagram card + chips),
  and `organizationSchema(sameAs)` in the root layout and About page.

## Stories

- Instagram-style **stories viewer** (`components/storefront/stories-viewer.tsx`):
  full-screen overlay, segmented progress, images auto-advance via rAF (5 s), videos via
  `ended`, tap/keyboard nav, product CTA, view tracking (best-effort,
  `lib/actions/stories.ts`).
- Story media can be any host, so the viewer/rail use plain `<img>` (not `next/image`)
  to avoid `remotePatterns`.
- Admin manager at `/admin/stories` (`stories` permission) with bulk publish/unpublish/
  delete.
