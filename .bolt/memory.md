# Project memory

## Product intent & audience

- Bloomberg-style corporate financial news portal for global food economics, agriculture markets, and commodity data.
- Complete Turkish-language interface; all UI labels, categories, content in Turkish.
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
- Components: news cards, section feeds, editor panel (haberler, destekler, tarihler, Ayarlar, sosyal medya ayarları, "Kazananlar/Kaybedenler Dipnotu", haber içi bloklar), auth screens, market data page with winners/losers list.
- Editor form: image upload (cloud), chart builder (label-value rows, live preview), text size toggle (Normal/Büyük), section selector, article sections, quote block.
- In-article blocks: editor-managed content blocks shown on article reading pages; each block has a "Görüneceği Bülten" scope — "Tüm bültenler" (default) or a specific section, filtering which article pages show it; block list shows scope badges.
- Comments: logged-in users see trash icon on own comments; guests none; editors can delete any.
- Navbar: logo, section links, search box only. Editor access exclusively in footer: clock-icon "Editör Paneli" link under copyright; sign-out inside panel.
- Footer social icons (Twitter/X, LinkedIn, Instagram, YouTube) render dynamically from DB — only non-empty links appear; open in new tab.
- Kurumsal hub page ("Biz Kimiz", "Misyon/Vizyon" + selection cards); sub-pages: `/kurumsal/sikca-sorulan-sorular`, `/kurumsal/yayin-ilkeleri`, `/kurumsal/kullanim-kosullari`. Shared page-title component for list-style pages.
- Editor panel "Ayarlar" tab: "Netlify Build Hook URL" text field + "Kaydet", plus "Şimdi Yeniden Derle" manual trigger button.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind, lucide-react; `@/` alias → `src/`. Deployed on Netlify.
- Database-backed news with RLS: write limited to `editor` role; drafts private; published public; images in storage bucket.
- First registered user auto-assigned `editor` role; others promoted via manual DB update.
- Comment deletion RLS: users delete own; editors delete any.
- Social links: `social_links` table, public read / editor-only write; managed via "Sosyal Medya Ayarları" tab with "Kaydet" confirmation.
- Winner/loser list DB-driven via editor footnote system (max 300 chars, newest active); price data may still be static.
- Editor entry point deliberately footer-only (user requirement); navbar auth buttons removed.
- Pre-launch security fix: hardcoded editor credentials removed; auth uses secure storage.
- Newsletter: `reply_to: gidaekomisi@kladogram.com`; automated on first `published` transition via DB trigger → edge function; duplicate prevention via record table; secret-key auth via locked settings table; `pg_net` enabled; select must include `published` explicitly (RLS column scoping gotcha). `published_at` only set on first publish transition — legacy articles have NULL; fallbacks to `created_at`.
- Turkish route naming (user requirement): `/anasayfa`, `/haber-okuma/:id`, `/sektor-haberleri`, `/piyasa-verileri`, kurumsal sub-pages. Legacy `/haber/...` redirects to `/haber-okuma/...`.
- SEO / Google News compliance:
  - Dynamic `NewsArticle` JSON-LD on every news detail page; per-page unique `<title>`/description via SEO hook; OG tags updated; canonical tags sitewide including per-article URLs.
  - `/anasayfa` → `/` client-side permanent redirect (optional Netlify `_redirects` 301 noted to user).
  - **News sitemap (dual mechanism):** build-time Node script writes Google News XML (articles from last 48h) to `dist/` and `public/news-sitemap.xml` — always writes even on empty DB/failure. `netlify/functions/news-sitemap.js` serves it as fallback (5-min cache). `force = true` removed from routing rules. Empty case emits placeholder homepage `<url>` so Search Console validates.
- Netlify Build Hook: URL stored in settings table, editor-only read/write (URL is a secret). Auto-POST on new publish, update of published article, publish/unpublish toggle, article delete; empty URL → no request. Manual rebuild button too. Sitemap refresh depends on hook being configured.
- Main sitemap: build-time generation querying DB (11 static + published articles with lastmod); refreshed via build hook.
- In-article block scoping: DB migration added a bulletin/section scope field to blocks; existing blocks migrated to "all bulletins" default; reading page filters blocks by article's section.

## Open questions & assumptions

- No admin UI for editor role assignment (manual DB step).
- Editor password rotation: in-panel password change offered but not confirmed.
- Sample content retained as fallback; removal TBD.
- SEO beyond sitemaps + JSON-LD + canonicals: no meta strategy for pagination, search, or hreflang yet.
- Chart rendering approach not finalized; currently custom from label-value data.
- Winner/loser price data may still be static; only footnote is DB-driven.
- Newsletter sender/from address not specified; no test-mode/dry-run.
- Main sitemap refresh depends on build hook being configured; before setup, manual redeploy needed after publishing.
- Root-domain 404: awaiting user confirmation that next Netlify deploy succeeds; cause unknown if build fails.
- Old `/haber/...` route kept for compatibility; eventual removal TBD.
- Social link URLs unvalidated; all four platforms currently empty pending editor input.
- Künye/İletişim page content is placeholder-quality; may need editor-supplied details.
- Server-side 301 for `/anasayfa` not added; revisit if crawler treatment proves insufficient.
- Build hook URL not yet confirmed as configured by user; hook-triggered builds take a few minutes (sitemap staleness window).
- In-article block scoping: whether block content itself varies per bulletin (vs. simple visibility filter) not yet explored.