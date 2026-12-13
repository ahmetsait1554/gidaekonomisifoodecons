# Project memory

## Product intent & audience

- Bloomberg-style corporate financial news portal for global food economics, agriculture markets, and commodity data.
- Complete Turkish-language interface; all UI labels, categories, and content in Turkish.
- Audience: financial professionals, agriculture/commodity market watchers, analysts, general readers.
- Editor-authored news flow: only editors create/publish; public reads published content.
- Targeting Google News / Google Discover eligibility (structured data, news sitemap, editorial transparency pages).

## Brand personality & voice

- Authoritative, corporate, data-driven tone — Bloomberg-like gravitas.
- Turkish financial journalism register; concise, precise, professional.

## Visual design & UX direction

- Dense, professional financial portal layout; lucide-react icons; Tailwind styling.
- News sections (Turkish): Manşet, Gündem, Piyasalar, Analiz, Gastro Ekonomi, Global, İklim Adaptasyonu.
- Brand mark: minimalist flat vector icon — golden wheat stalk curving behind three vertical bars (dark navy, green, warm mustard gold) with rising green arrow; no text. Shared SVG as favicon/app icon/logo glyph; "GıdaEkonomisi" wordmark as text.
- Brand palette: dark navy `#0B1F3A`, forest green `#1E7E34`, mustard gold `#D99B26`, white. Flat 2D, no gradients/shadows.
- Components: news cards, section feeds, editor panel (haberler, destekler, tarihler, sosyal medya ayarları, "Kazananlar/Kaybedenler Dipnotu"), auth screens, market data page with winners/losers list.
- Editor form: image upload (cloud), chart builder (label-value rows, live preview), text size toggle (Normal/Büyük), section selector, article sections, quote block.
- Comments: logged-in users see trash icon on own comments; guests none; editors can delete any.
- Navbar: logo, section links, search box only. Editor access exclusively in footer: clock-icon "Editör Paneli" link under copyright; sign-out inside panel.
- Footer social icons (Twitter/X, LinkedIn, Instagram, YouTube) render dynamically from DB — only non-empty links appear; open in new tab.
- Kurumsal hub page ("Biz Kimiz", "Misyon/Vizyon" + selection cards); sub-pages: `/kurumsal/sikca-sorulan-sorular`, `/kurumsal/yayin-ilkeleri`, `/kurumsal/kullanim-kosullari`. Shared page-title component for list-style pages.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind, lucide-react; `@/` alias → `src/`. Deployed on Netlify.
- Database-backed news with RLS: write limited to `editor` role; drafts private; published public; images in storage bucket.
- First registered user auto-assigned `editor` role; others promoted via manual DB update.
- Comment deletion RLS: users delete own; editors delete any.
- Social links: `social_links` table, public read / editor-only write; managed via "Sosyal Medya Ayarları" tab with "Kaydet" confirmation.
- Winner/loser list DB-driven via editor footnote system (max 300 chars, newest active); price data may still be static.
- Editor entry point deliberately footer-only (user requirement); navbar auth buttons removed.
- Pre-launch security fix: hardcoded editor credentials removed.
- Newsletter: `reply_to: gidaekomisi@kladogram.com`; automated on first `published` transition via DB trigger → edge function; duplicate prevention via record table; secret-key auth via locked settings table; `pg_net` enabled; select must include `published` explicitly (RLS column scoping gotcha). `published_at` only set on first publish transition — legacy articles have NULL; fallbacks to `created_at`.
- Turkish route naming (user requirement): `/anasayfa`, `/haber-okuma/:id`, `/sektor-haberleri`, `/piyasa-verileri`, kurumsal sub-pages. Legacy `/haber/...` redirects to `/haber-okuma/...`.
- SEO / Google News compliance:
  - Dynamic `NewsArticle` JSON-LD on every news detail page: headline, description, cover image, datePublished/dateModified (ISO 8601), author, publisher "GıdaEkonomisi" with logo.
  - **Canonical tags sitewide (GSC "duplicate without canonical" fix):** every route emits `<link rel="canonical">` with its own full URL, including news detail pages (per-article URL), section pages, and all kurumsal sub-pages.
  - **Per-page unique `<title>` and `<meta name="description">`:** generated on every page load via an SEO hook; news detail pages derive title/description from the article itself. Open Graph tags updated with same values.
  - **`/anasayfa` → `/` duplicate-home fix:** SPA-level permanent redirect to root; navbar "Ana Sayfa" link already points to root. Chose client-side redirect (not server 301) due to hash-based routing; noted to user that a Netlify `_redirects` 301 rule is optional. Canonicals are the primary fix for crawlers.
  - **News sitemap served by Netlify serverless function** (`netlify/functions/news-sitemap.js`): queries DB for articles published in last 48h, returns Google News XML with `Content-Type: application/xml`; 5-min cache; valid empty XML on DB failure. Routing rule `/news-sitemap.xml` → function with `status = 200, force = true` in both `netlify.toml` and `public/_redirects` so SPA catch-all can't override (GSC "Getirilemedi" fix). Supersedes earlier build-time generator.
  - Editorial transparency pages in footer under "Kurumsal": Künye (publisher info, editorial team, ethics), İletişim (email, response-time, correction guide), Yayın İlkeleri, Kullanım Koşulları, S.S.S.; included in main sitemap.
- Main sitemap: build-time generation querying DB (11 static + published articles with lastmod), correct XML content-type; live at `https://gidaekonomisi.com/sitemap.xml`.

## Open questions & assumptions

- No admin UI for editor role assignment (manual DB step).
- Editor password rotation: in-panel password change offered but not confirmed.
- Sample content retained as fallback (home, Sustainability climate box); removal TBD.
- SEO beyond sitemaps + JSON-LD + canonicals: no meta strategy for pagination, search, or hreflang yet.
- Chart rendering approach not finalized; currently custom from label-value data.
- Winner/loser price data may still be static; only footnote is DB-driven.
- Newsletter sender/from address not specified; no test-mode/dry-run.
- Main sitemap still build-time — needs rebuild/redeploy after publishing; news sitemap empty until a fresh article is published.
- Netlify env vars `SUPABASE_URL` / `SUPABASE_ANON_KEY` must be set in Netlify dashboard for the function to query DB (missing → empty sitemap, no error).
- Old `/haber/...` route kept for compatibility; eventual removal TBD.
- Social link URLs unvalidated; all four platforms currently empty pending editor input.
- Künye/İletişim page content is placeholder-quality publisher info; may need editor-supplied details.
- Server-side 301 for `/anasayfa` in `_redirects` not added (client-side redirect used due to hash routing); revisit if crawler treatment proves insufficient.