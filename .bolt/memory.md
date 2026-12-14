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
- Components: news cards, section feeds, editor panel (haberler, destekler, tarihler, Ayarlar, sosyal medya ayarları, "Kazananlar/Kaybedenler Dipnotu", haber içi bloklar, İklim Haritası), auth screens, market data page with winners/losers list.
- Editor form: image upload (cloud), chart builder (label-value rows, live preview), text size toggle (Normal/Büyük), section selector, article sections, quote block.
- In-article blocks: editor-managed blocks on article pages; "Görüneceği Bülten" scope ("Tüm bültenler" default or specific section); scope badges in block list.
- Date-range scheduling for in-article blocks: "Yayın Tarihi Aralığı" start/end datetime pickers; open-ended both ways allowed; expired/future-dated blocks auto-hidden even when active; short range label in block list; `blokYayindaMi` helper used on article page and panel.
- Comments: logged-in users see trash icon on own comments; guests none; editors can delete any.
- Navbar: logo, section links, search box only. Editor access exclusively in footer: "Editör Paneli" link under copyright; sign-out inside panel.
- Footer social icons (Twitter/X, LinkedIn, Instagram, YouTube) render dynamically from DB — only non-empty links appear; open in new tab.
- Kurumsal hub page ("Biz Kimiz", "Misyon/Vizyon" + selection cards); sub-pages: `/kurumsal/sikca-sorulan-sorular`, `/kurumsal/yayin-ilkeleri`, `/kurumsal/kullanim-kosullari`. Shared page-title component for list-style pages.
- Editor "Ayarlar" tab: Netlify Build Hook URL field, manual rebuild trigger, and "İklim Riski ve Gıda Güvenliği Haritası" card (region name + risk score rows, add/delete rows, Kaydet; Droplets icon). Risk score colors auto-assigned: 80+ red, 60–79 orange, 40–59 amber, <40 green. Map on Sustainability page reads from DB setting; falls back to built-in sample regions if unset/invalid — never blank.
- Climate map detail modal (editor + visitor): `IklimRiskBolgesi` type extended with `analiz` field (detailed agriculture analysis / risk explanation). In panel, each region row has a document icon + clickable region name opening a detail modal for editing analysis; saved via Kaydet. On Sustainability page, regions with analysis open a visitor-side modal (region name, risk score, explanation); regions without analysis are not clickable. Region deletion now requires confirmation; changes only persist to DB on Kaydet (refresh reverts unsaved deletes).

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind, lucide-react; `@/` alias → `src/`. Deployed on Netlify.
- Database-backed news with RLS: write limited to `editor` role; drafts private; published public; images in storage bucket.
- First registered user auto-assigned `editor` role; others promoted via manual DB update.
- Comment deletion RLS: users delete own; editors delete any.
- Social links: `social_links` table, public read / editor-only write; managed via "Sosyal Medya Ayarları" tab with save confirmation.
- Winner/loser list DB-driven via editor footnote system (max 300 chars, newest active); price data may still be static.
- Editor entry point deliberately footer-only (user requirement); navbar auth buttons removed.
- Auth credentials removed from code; auth uses secure storage (no secrets in memory).
- Newsletter: automated on first `published` transition via DB trigger → edge function; duplicate prevention via record table; secret-key auth via locked settings table; `pg_net` enabled; select must include `published` explicitly (RLS column scoping gotcha). `published_at` only set on first publish transition — legacy articles may have NULL; fallback to `created_at`. Reply-to: gidaekomisi@kladogram.com.
- Turkish route naming (user requirement): `/anasayfa`, `/haber-okuma/:id`, `/sektor-haberleri`, `/piyasa-verileri`, kurumsal sub-pages. Legacy `/haber/...` redirects to `/haber-okuma/...`.
- SEO / Google News compliance:
  - Dynamic `NewsArticle` JSON-LD on every news detail page; per-page unique title/description via SEO hook; OG + canonical tags sitewide.
  - `/anasayfa` → `/` client-side permanent redirect (optional Netlify `_redirects` 301 noted to user).
  - News sitemap (dual mechanism): build-time Node script writes Google News XML (last 48h) to `dist/` and `public/news-sitemap.xml` — always writes even on empty DB/failure; Netlify function fallback (5-min cache) emits placeholder homepage `<url>` when empty.
- Netlify Build Hook: URL stored in settings table, editor-only read/write (URL is a secret). Auto-POST on publish/unpublish, update, delete of articles; manual rebuild button too. Sitemap refresh depends on hook being configured.
- Main sitemap: build-time generation (static pages + published articles with lastmod); refreshed via build hook.
- In-article block scoping: DB migration added bulletin/section scope field; blocks filtered by article's section; date-range scheduling with DB fields + panel form + display/list filtering.
- Climate risk map config stored as JSON in `site_settings`; edited via Ayarlar tab; settings-backed values need no rebuild — changes appear immediately. Region analysis stored in same JSON; visitor modal only on Sustainability page.
- Some source files have CRLF or mixed line endings — edits must account for that (caused failed patch matches before).
- Panel settings tabs are single-component (`AyarlarYonetim`); new editor settings are added as cards within it.

## Open questions & assumptions

- No admin UI for editor role assignment (manual DB step).
- Sample content retained as fallback; removal TBD.
- SEO beyond sitemaps + JSON-LD + canonicals: no meta strategy for pagination, search, or hreflang yet.
- Chart rendering approach not finalized; currently custom from label-value data.
- Winner/loser price data may still be static; only footnote is DB-driven.
- Newsletter sender/from address not specified; no test-mode/dry-run.
- Main sitemap refresh depends on build hook being configured; before setup, manual redeploy needed after publishing.
- Root-domain 404: awaiting user confirmation that next Netlify deploy succeeds.
- Old `/haber/...` route kept for compatibility; eventual removal TBD.
- Social link URLs unvalidated; all four platforms currently empty pending editor input.
- Künye/İletişim page content is placeholder-quality.
- Server-side 301 for `/anasayfa` not added; revisit if needed.
- Build hook URL not yet confirmed as configured; hook-triggered builds take a few minutes (sitemap staleness window).
- In-article block scoping: whether block content varies per bulletin (vs. visibility filter) not yet explored.
- Block date-range scheduling: no bulk-expiry UI or expiry notifications; timezon…