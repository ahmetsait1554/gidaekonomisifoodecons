# Project memory

## Product intent & audience

- Bloomberg-style corporate financial news portal for global food economics, agriculture markets, and commodity data.
- Complete Turkish-language interface; all UI labels, categories, and content in Turkish.
- Audience: financial professionals, agriculture/commodity market watchers, analysts, general readers.
- Editor-authored news flow: only editors create/publish; public reads published content.

## Brand personality & voice

- Authoritative, corporate, data-driven tone — Bloomberg-like gravitas.
- Turkish financial journalism register; concise, precise, professional.

## Visual design & UX direction

- Dense, professional financial portal layout; lucide-react icons; Tailwind styling.
- News sections (Turkish): Manşet, Gündem, Piyasalar, Analiz, Gastro Ekonomi, Global, İklim Adaptasyonu.
- Brand mark: minimalist flat vector icon — golden wheat stalk curving behind three vertical bars (dark navy, green, warm mustard gold) with rising green arrow; no text. Shared SVG used as favicon/app icon/logo glyph; "GıdaEkonomisi" wordmark as text.
- Brand palette: dark navy `#0B1F3A`, forest green `#1E7E34`, mustard gold `#D99B26`, white. Flat 2D, no gradients/shadows; bold strokes for legibility.
- Components: news cards, section feeds, editor panel (haberler, destekler, tarihler, sosyal medya ayarları, "Kazananlar/Kaybedenler Dipnotu"), auth screens, market data page with winners/losers list.
- Editor form: image upload (cloud), chart builder (label-value rows, live preview), text size toggle (Normal/Büyük), section selector, article sections, quote block.
- Comments: logged-in users see trash icon on own comments; guests none; editors can delete any.
- Navbar: logo, section links, search box only. Editor access exclusively in footer: clock-icon "Editör Paneli" link under copyright; sign-out inside panel.
- Footer social icons (Twitter/X, LinkedIn, Instagram, YouTube) render dynamically from DB — only platforms with non-empty links appear; links open in new tab.
- Kurumsal page is a hub/landing ("Biz Kimiz", "Misyon/Vizyon" + three selection cards); SSS and yayın ilkeleri moved to sub-pages. Sub-pages: `/kurumsal/sikca-sorulan-sorular`, `/kurumsal/yayin-ilkeleri`, `/kurumsal/kullanim-kosullari` (seven clauses). Shared page-title component for list-style pages.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind, lucide-react; `@/` alias → `src/`.
- Database-backed news with RLS: write limited to `editor` role; drafts private; published public; images in storage bucket.
- First registered user auto-assigned `editor` role; others promoted via manual DB update.
- Comment deletion RLS: users delete own; editors delete any.
- **Social links:** `social_links` table, public read / editor-only write (user requirement: DB-backed, visible to all visitors, no localStorage). Managed via "Sosyal Medya Ayarları" tab in editor panel with per-platform text fields + "Kaydet" (green confirmation). Icons auto-appear/disappear based on non-empty link values.
- Winner/loser list DB-driven via editor footnote system (max 300 chars, newest active); price data may still be static.
- "İklim Adaptasyonu" section added via DB constraint migration; sections centralized in `supabase.ts`, editor form, Sustainability page.
- Editor entry point deliberately footer-only (user requirement); navbar auth buttons removed.
- Pre-launch security fix: hardcoded editor credentials removed.
- Newsletter: `reply_to: gidaekomisi@kladogram.com`; automated on first `published` transition via DB trigger → edge function, styled email to bulletin subscribers. Duplicate prevention via record table; secret-key auth via locked settings table; `pg_net` enabled; select must include `published` explicitly (RLS column scoping gotcha).
- Turkish route naming (user requirement): `/anasayfa`, `/haber-okuma/:id`, `/sektor-haberleri` (own page), `/piyasa-verileri`, kurumsal sub-pages above. Legacy `/haber/...` redirects to `/haber-okuma/...`.
- Sitemap (user request): SPA served index.html at `/sitemap.xml` (Search Console error). Fixed via build-time generation: build script queries DB, emits real `sitemap.xml` (11 static + published articles with lastmod) with correct XML content-type; `robots.txt` references it. Live: `https://gidaekonomisi.com/sitemap.xml`.

## Open questions & assumptions

- No admin UI for editor role assignment (manual DB step).
- Editor password rotation: in-panel password change offered but not confirmed.
- Sample content retained as fallback (home, Sustainability climate box); removal TBD.
- No SEO beyond sitemap (no meta strategy, pagination, or search strategy yet).
- Chart rendering approach not finalized; currently custom from label-value data.
- Winner/loser price data may still be static; only footnote is DB-driven.
- Newsletter sender/from address not specified; no test-mode/dry-run for newsletter.
- Sitemap regenerates only on rebuild/redeploy after publishing new articles — editor may need reminding.
- Old `/haber/...` route kept for compatibility; eventual removal TBD.
- Social link URLs unvalidated (no format check); all four platforms currently empty pending editor input.